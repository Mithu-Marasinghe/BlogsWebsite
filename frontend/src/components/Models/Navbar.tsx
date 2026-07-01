import { AppBar, Avatar, Button, Divider, IconButton, ListItemIcon, Menu, MenuItem, Toolbar } from "@mui/material"
import { Outlet, useNavigate } from "react-router-dom"
import { useAuthStore } from "../../store/userStore";
import { useEffect, useState } from "react";
import axios from "axios";
import { Bookmarks, Logout, Person } from "@mui/icons-material";
import { useRefreshNavbar } from "../../store/refreshNavbarStore";

const Navbar = () => {
    const navigate = useNavigate();
    const {userId, token} = useAuthStore(store => store.auth)
    const removeAuth = useAuthStore(store => store.removeAuth)
    const [imageURL, setImageURL] = useState("")
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const refresh = useRefreshNavbar(store => store.refresh)
    const open = Boolean(anchorEl);

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        axios.post("http://localhost:4941/api/v1/users/logout",{}, {
            headers: {
                "X-Authorization": token
            }
        }).then(() => {
            removeAuth()
            navigate("/login")
        }, (error) => {
            console.log(error)
        })
    }


    useEffect(() => {
        axios.get("http://localhost:4941/api/v1/users/" + userId + "/image", {
            responseType: "blob"
        })
            .then((response) => {
                const url = URL.createObjectURL(response.data)
                setImageURL(url)
            }, (error) => {
                setImageURL("")
            })
    }, [refresh, userId])

    return <div>
                <AppBar position="absolute" variant="outlined" sx={{backgroundColor: "#cacaca", padding: "5px"}}>
                    <Toolbar variant="dense">
                        <Button
                            color="success"
                            disableElevation
                            variant="contained"
                            component="div"
                            sx={{ mr: "auto"}}
                            onClick={() => navigate("/")}
                        >
                            Home
                        </Button>
                        {!userId ? 
                        <div style={{display: "flex", flexDirection:"row" ,gap: "10px"}}>
                            <Button disableElevation variant="contained" sx={{boxShadow: "none"}} onClick={() => navigate("/login")}>Login</Button>
                            <Button disableElevation variant="contained" sx={{boxShadow: "none"}} onClick={() => navigate("/register")}>Register</Button>
                        </div>
                        : <>
                            <IconButton onClick={handleClick}>
                                <Avatar onClick={handleClick} src={imageURL} />
                            </IconButton>
                        
                            <Menu
                            anchorEl={anchorEl}
                            open={open}
                            onClose={handleClose}
                            onClick={handleClose}
                            disableScrollLock
                            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                            >
                            <MenuItem onClick={() => {navigate("/users/" + userId)}}>
                                <ListItemIcon>
                                    <Person fontSize="small" />
                                </ListItemIcon>
                                View Profile
                            </MenuItem>
                            <MenuItem onClick={() => {navigate("/my-blogs")}}>
                                <ListItemIcon>
                                    <Bookmarks fontSize="small" />
                                </ListItemIcon>
                                My Blogs
                            </MenuItem>
                            <Divider />
                            <MenuItem style={{backgroundColor: "red"}} onClick={handleLogout}>
                                <ListItemIcon>
                                    <Logout fontSize="small" />
                                </ListItemIcon>
                                Logout
                            </MenuItem>
                            </Menu>
                            </>}
                    </Toolbar>
                </AppBar>
                <Toolbar />
                <main>
                    <Outlet />
                </main>
            </div>

}

export default Navbar