import { Button, Card, CardMedia, IconButton, InputAdornment, TextField, Typography } from "@mui/material"
import axios from "axios";
import { useRef, useState } from "react";
import { useAuthStore } from "../store/userStore";
import { useNavigate } from "react-router-dom";
import { CloudUpload, Visibility, VisibilityOff } from "@mui/icons-material";
import defaultPhoto from "../assets/default-photo.jpg"

const Register = () => {
    const [imageURL, setImageURL] = useState<string>(defaultPhoto);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);


    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        firstName: "",
        lastName: "",
        password: ""
    });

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

    const handleClickShowPassword = () => setShowPassword((show) => !show);

    const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
    };

    const handleMouseUpPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
    };

    const [errorData, setErrorData] = useState({
        emailError: "",
        firstNameError: "",
        lastNameError: "",
        passwordError: ""
    })
    const [isRegistering, setIsRegistering] = useState<boolean>(false)

    const setAuth = useAuthStore(store => store.setAuth)
    const navigate = useNavigate()

    const handleDataChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const validate = () => {
        let isValid = true;

        const newErrors = {
            emailError: "",
            firstNameError: "",
            lastNameError: "",
            passwordError: ""
        };

        if (formData.email.length > 256) {
            newErrors.emailError = "Email cannot be longer than 256 characters";
            isValid = false;
        }

        if (formData.password.length < 6 || formData.password.length > 64) {
            newErrors.passwordError = "Password must be between 6 and 64 characters";
            isValid = false;
        }

        if (formData.firstName.length > 64) {
            newErrors.firstNameError = "First Name cannot be longer than 64 characters";
            isValid = false;
        }

        if (formData.lastName.length > 64) {
            newErrors.lastNameError = "Last Name cannot be longer than 64 characters";
            isValid = false;
        }

        setErrorData(newErrors);

        return isValid;
    }

    const handleLogin = () => {
        axios.post("http://localhost:4941/api/v1/users/login", { email: formData.email, password: formData.password })
            .then((response) => {
                setAuth(response.data)
                uploadPicture(response.data)
                navigate("/home")
            })
    }

    const uploadPicture = ({ userId, token }: Auth) => {
        if (!selectedFile) return;
        axios.put("http://localhost:4941/api/v1/users/" + userId + "/image", selectedFile, {
            headers: {
                "Content-Type": selectedFile.type,
                "X-Authorization": token
            }
        })
    }

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault();
        if (!validate()) {
            setFormData({
                ...formData,
                password: ""
            });
            return
        }
        setIsRegistering(true)

        axios.post("http://localhost:4941/api/v1/users/register", formData)
            .then((response) => {
                handleLogin()
            })
            .catch((error) => {
                setFormData({ ...formData, password: "" })

                if (error.response) {
                    if (error.response.statusText.includes("Email already in use")) {
                        setErrorData((prev) => ({
                            ...prev,
                            emailError: "Email already in use"
                        }));
                    }
                }
            }).finally(() => {
                setIsRegistering(false)
            })

    }

    return (<div className="pageRoot" style={{ paddingLeft: "200px", paddingRight: "200px" }}>
        <Card variant="outlined" sx={{ padding: "20px" }}>
            <form style={{ display: "flex", flexDirection: "column", gap: "20px" }} onSubmit={handleSubmit}>
                <Typography variant="h4">Register Form</Typography>
                <CardMedia
                    image={imageURL || defaultPhoto}
                    sx={{
                        width: 200,
                        height: 200,
                        alignSelf: "center",
                        objectFit: "cover",
                    }}
                />
                <Button
                    variant="contained"
                    color="success"
                    disableElevation
                    startIcon={<CloudUpload />}
                    sx={{ width: "400px", alignSelf: "center" }}
                    onClick={() => {
                        fileInputRef.current?.click()
                    }}
                >
                    Upload Profile Picture
                </Button>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.gif"
                    hidden
                    onChange={(e) => {
                        handleFileChange(e)
                    }
                    }
                />
                <TextField required error={errorData.emailError.length > 0} helperText={errorData.emailError} type="email" label="Email" size="small" name="email" value={formData.email} onChange={handleDataChange} />
                <TextField required error={errorData.firstNameError.length > 0} helperText={errorData.firstNameError} label="First Name" size="small" name="firstName" value={formData.firstName} onChange={handleDataChange} />
                <TextField required error={errorData.lastNameError.length > 0} helperText={errorData.lastNameError} label="Last Name" size="small" name="lastName" value={formData.lastName} onChange={handleDataChange} />
                <TextField required error={errorData.passwordError.length > 0} helperText={errorData.passwordError} label="Password" size="small" name="password" value={formData.password} onChange={handleDataChange}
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
                <Button type="submit" variant="contained" disabled={isRegistering}>{isRegistering ? 'Registering...' : 'Register'}</Button>

            </form>
        </Card>
    </div>)
}

export default Register