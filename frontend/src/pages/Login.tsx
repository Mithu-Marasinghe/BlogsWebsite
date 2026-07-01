import { Button, Card, IconButton, InputAdornment, TextField, Typography } from "@mui/material"
import axios from "axios";
import { useState } from "react"
import { useAuthStore } from "../store/userStore";
import { useNavigate } from "react-router-dom";
import { Visibility, VisibilityOff } from "@mui/icons-material";

const Login = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    })

    const handleClickShowPassword = () => setShowPassword((show) => !show);

    const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
    };

    const handleMouseUpPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
    };

    const [errorData, setErrorData] = useState({
        emailError: "",
        passwordError: ""
    })

    const handleDataChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const setAuth = useAuthStore(store => store.setAuth)
    const navigate = useNavigate()
    const [isLogging, setIsLogging] = useState<boolean>(false)

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault()
        if (!validate()) {
            setFormData({
                ...formData,
                password: ""
            });
            return
        }
        setIsLogging(true)
        axios.post("http://localhost:4941/api/v1/users/login", formData)
            .then((response) => {
                setAuth(response.data)
                navigate("/home")
            })
            .catch((error) => {
            setFormData({...formData, password: ""})

            if (error.response) {
                if (error.response.statusText.includes("Invalid email/password")) {
                    setErrorData({
                        emailError: "",
                        passwordError: "Invalid email/password"
                    })
                }
            } else {
                console.error(error)
            }})
            .finally(() => {
                setIsLogging(false)
            })
    }

    const validate = () => {
        let isValid = true

        const newErrors = {
            emailError: "",
            passwordError: ""
        }

        if (formData.email.length > 256) {
            newErrors.emailError = "Email cannot be longer than 256 characters"
            isValid = false
        }
        if (formData.password.length < 6 || formData.password.length > 64) {
            newErrors.passwordError = "Password must be between 6 and 64 characters"
            isValid = false
        }
            
        setErrorData(newErrors);

        return isValid;
    }

    return (<div className="pageRoot" style={{paddingLeft: "200px", paddingRight: "200px"}}>
        <Card variant="outlined" sx={{padding: "20px"}}>
            <form style={{display: "flex", flexDirection: "column", gap: "20px"}} onSubmit={handleSubmit}>
                <Typography variant="h4">Login Form</Typography>
                <TextField error={errorData.emailError.length > 0} helperText={errorData.emailError} type="email" required label="Email" size="small" name="email" value={formData.email} onChange={handleDataChange} />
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
                <Button type="submit" variant="contained" disabled={isLogging}>{isLogging ? 'Logging in...' : 'Log in'}</Button>

            </form>
        </Card>
    </div>)
}

export default Login