import { Close, CloudUpload, Visibility, VisibilityOff } from "@mui/icons-material"
import { Button, CardMedia, Dialog, DialogActions, DialogContent, DialogTitle, Divider, IconButton, InputAdornment, TextField } from "@mui/material"
import axios from "axios"
import { useEffect, useRef, useState } from "react"
import { useAuthStore } from "../../store/userStore"
import { useRefreshNavbar } from "../../store/refreshNavbarStore"

type EditProfileFormProps = {
    open: boolean
    setOpen: (val: boolean) => void
    refreshUser: () => void
    currentImageURL: string
    user: User
    userId: string
}

const EditProfileForm = ({open, setOpen, user, userId, refreshUser, currentImageURL}: EditProfileFormProps) => {
    const [firstName, setFirstName] = useState("")
    const [lastName, setLastName] = useState("")
    const [imageURL, setImageURL] = useState("")
    const [email, setEmail] = useState("")
    const [currentPassword, setCurrentPassword] = useState("")
    const [showCurrentPassword, setShowCurrentPassword] = useState(false)
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const {token} = useAuthStore(store => store.auth)
    const [isUpdating, setIsUpdating] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [password, setPassword] = useState("")
    const fileInputRef = useRef<HTMLInputElement>(null);
    const setRefresh = useRefreshNavbar((store) => store.setRefresh)
    const [errorData, setErrorData] = useState({
        emailError: "",
        firstNameError: "",
        lastNameError: "",
        passwordError: "",
        currentPasswordError: ""
    })

    const handleClose = () => {
        setPassword("")
        setCurrentPassword("")
        setFirstName(user.firstName)
        setLastName(user.lastName)
        setEmail(user.email)
        setOpen(false)
    }

    useEffect(() => {
        setFirstName(user.firstName)
        setLastName(user.lastName)
        setEmail(user.email)
        setImageURL(currentImageURL)
    }, [user, currentImageURL])

    const handleClickShowPassword = () => setShowPassword((show) => !show)
    const handleClickShowCurrentPassword = () => setShowCurrentPassword((show) => !show)

    const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
    };

    const handleMouseUpPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const validTypes = ["image/jpeg", "image/png", "image/gif"];

        if (!validTypes.includes(file.type)) {
            alert("Only JPG, PNG, or GIF files are allowed");
            return;
        }

        setSelectedFile(file)

        const imageUrl = URL.createObjectURL(file);
        setImageURL(imageUrl);
    };

    const validate = () => {
        let isValid = true
        let newErrors = {
            emailError: "",
            firstNameError: "",
            lastNameError: "",
            passwordError: "",
            currentPasswordError: ""
        }
        if (email.length > 256) {
            newErrors.emailError = "Email cannot be more than 256 characters"
            isValid = false
        }

        if (firstName.length > 64) {
            newErrors.firstNameError = "First Name cannot be more than 64 characters"
            isValid = false
        }

        if (lastName.length > 64) {
            newErrors.lastNameError = "Last Name cannot be more than 64 characters"
            isValid = false
        }

        if ((currentPassword.length > 0 || password.length > 0)&& (password.length < 6 || password.length > 64)) {
            newErrors.passwordError = "Password must be between 6 and 64 characters"
            isValid = false
        }

        if ((currentPassword.length > 0 || password.length > 0) && (currentPassword.length < 6 || currentPassword.length > 64)) {
            newErrors.currentPasswordError = "Current password must be between 6 and 64 characters"
            isValid = false
        }

        setErrorData(newErrors)

        return isValid
    }

    const handleRemovePicture = () => {
        setImageURL("")
        setSelectedFile(null)
    }

    const handleUpdate = (e: React.SubmitEvent) => {
        e.preventDefault()
        if (!validate()) {
            setPassword("")
            setCurrentPassword("")
            return
        }
        setIsUpdating(true)
        const payload = {
            "email": email,
            "firstName": firstName,
            "lastName": lastName,
            ...(currentPassword || password
                ? {
                    currentPassword,
                    password
                }
                : {})
        }

        axios.patch("http://localhost:4941/api/v1/users/" + userId, payload, {
            headers: {
                "X-Authorization": token
            }
        }
        ).then((response) => {
            handleUploadPicture()
            handleClose()
        }, (error) => {
            setPassword("")
            setCurrentPassword("")
            if (error.response) {
                if (error.response.statusText.includes("Incorrect currentPassword")) {
                    setErrorData({
                        emailError: "",
                        firstNameError: "",
                        lastNameError: "",
                        passwordError: "",
                        currentPasswordError: "Invalid Current Password"
                    })
                }
                if (error.response.statusText.includes("can not be the same")) {
                    setErrorData({
                        emailError: "",
                        firstNameError: "",
                        lastNameError: "",
                        passwordError: "New password cannot be the same as the old password",
                        currentPasswordError: ""
                    })
                }
                if (error.response.statusText.includes("Email already in use")) {
                    setErrorData({
                        emailError: "Email already in use",
                        firstNameError: "",
                        lastNameError: "",
                        passwordError: "",
                        currentPasswordError: ""
                    })
                }
            }
        }).finally(() => 
            setIsUpdating(false)
        )
    }

    const handleUploadPicture = () => {
        if (selectedFile) {
            axios.put("http://localhost:4941/api/v1/users/" + userId + "/image", selectedFile, {
                headers: {
                    "X-Authorization": token,
                    "Content-Type": selectedFile.type
                }
            })
        } else if (currentImageURL) {
            axios.delete("http://localhost:4941/api/v1/users/" + userId + "/image", {
                headers: {
                    "X-Authorization": token
                }
            })
        }
    

        refreshUser()
        setRefresh()
    }

    return <Dialog maxWidth="lg" fullWidth open={open} onClose={handleClose}>
            <DialogTitle>Edit Profile</DialogTitle>
            <Divider />
            <DialogContent>
                <div style={{paddingBottom: 20, display: "flex", flexDirection: "column", gap: "15px"}}>
                
                {(imageURL) &&
                    <div style={{display: "flex", flexDirection: "row", alignItems: "flex-start", gap: "5px"}}>
                        <CardMedia image={imageURL} sx={{width: 300, height: 300}}/>
                        <IconButton color="error" onClick={handleRemovePicture}>
                            <Close />
                        </IconButton>
                    </div>
                }
                <Button
                    variant="contained"
                    disableElevation
                    startIcon={<CloudUpload />}
                    sx={{alignSelf: "flex-start"}}
                    onClick={() => {
                        fileInputRef.current?.click()
                    }}
                    >
                    Upload New Profile Picture
                    </Button>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.gif"
                    hidden
                    onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (!file) {
                            return
                        }
                        handleFileChange(e)
                        }}
                />
                </div>
                <form onSubmit={handleUpdate} id="edit-user-form" style={{display: "flex", flexDirection: "column", gap: "20px"}}>
                    <TextField error={errorData.firstNameError.length > 0} helperText={errorData.firstNameError} required value={firstName} size="small" label="First Name" onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFirstName(e.target.value)} />
                    <TextField error={errorData.lastNameError.length > 0} helperText={errorData.lastNameError} required size="small" value={lastName} label="Last Name" onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLastName(e.target.value)}/>
                    <TextField error={errorData.emailError.length > 0} helperText={errorData.emailError} required size="small" value={email} type="email" label="Email" onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}/>
                    <Divider textAlign="left">Update Password (Optional)</Divider>
                    <TextField error={errorData.currentPasswordError.length > 0} helperText={errorData.currentPasswordError} label="Current Password" size="small" name="currentPassword" 
                        value={currentPassword} 
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCurrentPassword(e.target.value)}
                        type={showCurrentPassword ? 'text' : 'password'}
                        slotProps={{
                            input: {
                            endAdornment: <InputAdornment position="end"><IconButton
                                    aria-label={
                                        showCurrentPassword ? 'hide the password' : 'display the password'
                                    }
                                    onClick={handleClickShowCurrentPassword}
                                    onMouseDown={handleMouseDownPassword}
                                    onMouseUp={handleMouseUpPassword}
                                    edge="end"
                                    >
                                    {showCurrentPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                    </IconButton>
                                </InputAdornment>,
                            },
                        }}
                    />
                    <TextField error={errorData.passwordError.length > 0} helperText={errorData.passwordError} label="New Password" size="small" name="password" 
                        value={password} 
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                        type={showPassword ? 'text' : 'password'}
                        slotProps={{
                            input: {
                            endAdornment: <InputAdornment position="end"><IconButton
                                    aria-label={
                                        showPassword ? 'hide the password' : 'display the password'
                                    }
                                    onClick={handleClickShowPassword}
                                    onMouseDown={handleMouseDownPassword}
                                    onMouseUp={handleMouseUpPassword}
                                    edge="end"
                                    >
                                    {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                    </IconButton>
                                </InputAdornment>,
                            },
                        }}
                    />
                </form>
            </DialogContent>
            <DialogActions>
                <Button disableElevation variant="contained" color="error" onClick={handleClose}>Cancel</Button>
                <Button disableElevation variant="contained" type="submit" form="edit-user-form" disabled={isUpdating}>
                {isUpdating ? "Updating" : "Update"}
                </Button>
            </DialogActions>
        </Dialog>
}

export default EditProfileForm