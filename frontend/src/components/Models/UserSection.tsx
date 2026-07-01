import { Button, CardMedia, Typography } from "@mui/material"
import defaultPhoto from "../../assets/default-photo.jpg"
import { useNavigate } from "react-router-dom"

type UserSectionProps = {
    imageURL: string,
    firstName: string,
    lastName: string
    userId: number,
    clickable?: boolean
}

const UserSection = ({imageURL, firstName, lastName, userId, clickable = true}: UserSectionProps) => {
    const navigate = useNavigate()

    return (
        <Button color="inherit" style={{display: "flex", flexDirection: "column", alignItems: "flex-end", pointerEvents: clickable ? "auto" : "none",}} onClick={() => navigate(`/users/${userId}`)}>
            <CardMedia
                image={imageURL || defaultPhoto}
                sx={{   
                    width: 75,
                    height: 75  ,
                    objectFit: "cover",
                }}
            />
            <Typography variant="overline">{firstName + " " + lastName}</Typography>
        </Button>
    )
}

export default UserSection