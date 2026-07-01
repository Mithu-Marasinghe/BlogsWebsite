import { Card, CardContent, CardMedia, IconButton, Typography } from "@mui/material"
import { useParams } from "react-router-dom"
import { useAuthStore } from "../store/userStore"
import { useEffect, useState } from "react"
import defaultPhoto from "../assets/default-photo.jpg"
import axios from "axios"
import { Edit } from "@mui/icons-material"
import UserSerieses from "../components/User/UserSerieses"
import EditProfileForm from "../components/User/EditProfileForm"

const User = () => {
    const {userId, token} = useAuthStore(store => store.auth)
    const [userInfo, setUserInfo] = useState<User | null>(null)
    const [isMyProfile, setIsMyProfile] = useState(false)
    const [openEditDialog, setOpenEditDialog] = useState(false)
    const [refresh, setRefresh] = useState(false)
    const [imageURL, setImageURL] = useState("")
    const {id} = useParams()

    useEffect(() => {
        setIsMyProfile(userId == parseInt(id))
        axios.get("http://localhost:4941/api/v1/users/" + id, {
                headers: {
                    "X-Authorization": token
                }
            })
            .then((response) => {
                setUserInfo(response.data)
            }, (error) => {
                console.log(error)
            })
        axios.get("http://localhost:4941/api/v1/users/" + id + "/image", {
            responseType: "blob"
        })
            .then((response) => {
                const url = URL.createObjectURL(response.data)
                setImageURL(url)
            }, (error) => {
                setImageURL("")
            })
    }, [id, refresh])
    
    const refreshUser = () => {
        setRefresh((prev) => !prev)
    }

    return <div>
    <div style={{paddingLeft: "100px", paddingRight: "100px", paddingTop: "20px", display: "flex", justifyContent: "center"}}>
        <Card variant="outlined" sx={{display: "flex", flexDirection: "column", gap: "20px", padding: "20px", alignItems: "center", width: "50%"}}>
            {userInfo ? (
                <CardContent sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center"
                    }}>
                    <div style={{position: "relative", display: "flex", justifyContent: "center", width: "100%"}}>
                        <CardMedia image={imageURL || defaultPhoto} sx={{width: 300, height: 300, alignSelf: "center"}}/>
                        {isMyProfile && <div><IconButton sx={{position: "absolute", right: 0, top: 0, width: "40px", minWidth: 0, backgroundColor: "rgb(252, 173, 2)", color: "black", borderRadius: "5px", "&:hover": {backgroundColor: "rgb(194, 133, 2)"}}} onClick={() => setOpenEditDialog(true)}>
                            <Edit />
                        </IconButton>
                        <EditProfileForm open={openEditDialog} setOpen={setOpenEditDialog} user={userInfo} userId={id} refreshUser={refreshUser} currentImageURL={imageURL}/>
                        </div>
                        }
                    </div>
                    <Typography align="center" variant="h2" sx={{paddingTop: "20px"}}>
                        {userInfo.firstName} {userInfo.lastName}
                    </Typography>
                    <Typography align="center">
                        {userInfo.email}
                    </Typography>
                </CardContent>)
                : <Typography color="error">User not found</Typography>}
            </Card>
            
        </div>
        {userInfo && 
        <UserSerieses userId={id} refresh={refresh} />
        }   
    </div> 
}

export default User