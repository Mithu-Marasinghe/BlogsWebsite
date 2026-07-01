import { Card, CardContent, Divider, Typography } from "@mui/material"
import axios from "axios"
import { useEffect, useState } from "react"
import { SubdirectoryArrowRight } from "@mui/icons-material"
import UserSection from "../Models/UserSection"

type SubCommentProps = {
    subComment: BlogComment
}

const SubComment = ({subComment}: SubCommentProps) => {
    const [imageURL, setImageURL] = useState("")
    const date: Date = new Date(subComment.timestamp)

    useEffect(() => {
        axios.get("http://localhost:4941/api/v1/users/" + subComment.commenterId + "/image", {
            responseType: "blob"
            })
            .then((response) => {
                const url = URL.createObjectURL(response.data)
                setImageURL(url)
            }, () => {
                setImageURL("");
            })
    }, [subComment])

    return <div style={{paddingLeft: "80px"}}>
        <div style={{display: "flex", flexDirection: "row"}}>
            <SubdirectoryArrowRight sx={{paddingTop: "10px"}} />
            <Card variant="outlined">
                <CardContent>
                    <div style={{display: "flex", flexDirection: "row", alignItems: "flex-start"}}>
                        <div style={{flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "flex-start",
                            textAlign: "left"}}>
                            <Typography variant="caption">
                                {date.toLocaleString(
                                    undefined, {
                                    dateStyle: "medium",
                                    timeStyle: "short"
                                })}
                            </Typography>
                            <Typography variant="body1">
                                {subComment.comment}
                            </Typography>
                        </div>
                       <Divider orientation="vertical" flexItem sx={{mx: 2}} />
                    
                        <UserSection imageURL={imageURL} firstName={subComment.commenterFirstName} lastName={subComment.commenterLastName} userId={subComment.commenterId} />
                    </div>
                </CardContent>
            </Card>
        </div>
    </div>
}

export default SubComment