import { Button, Card, CardContent, Divider, TextField, Typography } from "@mui/material"
import SubComment from "./SubComment"
import { useEffect, useState } from "react"
import axios from "axios"
import { useAuthStore } from "../../store/userStore";
import UserSection from "../Models/UserSection";


type CommentProps = {
    comment: BlogComment
    subComments: BlogComment[]
    blogId: string
    setRefresh: (val: boolean) => void
    refresh: boolean
}

const Comment = ({comment, subComments, blogId, setRefresh, refresh}: CommentProps) => {
    const [imageURL, setImageURL] = useState("")
    const [replyError, setReplyError] = useState("")
    const [reply, setReply] = useState("")
    const {token} = useAuthStore(store => store.auth)
    const date: Date = new Date(comment.timestamp)
    

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault()
        if (reply.length > 512) {
            setReplyError("Reply cannot be more than 512 characters")
            return
        } else {
            setReplyError("")
        }

        if (!token) alert("Log in or Register to comment on blogs")
        axios.post("http://localhost:4941/api/v1/blogs/" + blogId + "/comments", {
            "comment": reply,
            "parentId": comment.commentId
        }, {
            headers: {
                "X-Authorization": token
            }
        }).then(() => {
            setReply("")
            setRefresh(!refresh)
        })
    }

    useEffect(() => {
        axios.get("http://localhost:4941/api/v1/users/" + comment.commenterId + "/image", {
            responseType: "blob"
            })
            .then((response) => {
                const url = URL.createObjectURL(response.data)
                setImageURL(url)
            }, () => {
                setImageURL("");
            })
    }, [comment])

    return <div style={{ paddingTop: "5px"}}>
        <Card variant="outlined" sx={{width: "fit-content"}}>
            <CardContent>
                <div style={{display: "flex", flexDirection: "row", alignItems: "flex-start"}}>
                    <div style={{
                        width: "fit-content",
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
                        <Typography variant="h5">
                            {comment.comment}
                        </Typography>
                        <Typography variant="subtitle2" sx={{paddingTop: "20px"}}>{subComments.length + ((subComments.length > 1 || subComments.length == 0) ? " replies" : " reply")}</Typography>
                    </div>
                    <Divider orientation="vertical" flexItem sx={{mx: 2}} />
                    <UserSection imageURL={imageURL} firstName={comment.commenterFirstName} lastName={comment.commenterLastName} userId={comment.commenterId} />
                </div>
            </CardContent>
        </Card>
        <div style={{display: "flex", flexDirection: "column", gap: "1px", paddingTop: "1px"}}>
            {subComments
                .sort((c1, c2) => c1.timestamp.localeCompare(c2.timestamp))
                .map((subComment) => <SubComment key={subComment.commentId} subComment={subComment} />)}
            <form onSubmit={handleSubmit}>
                <div
                    style={{
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        gap: "10px",
                        paddingTop: "5px",
                        paddingBottom: "5px",
                        paddingLeft: "107px"
                    }}
                >
                    <TextField error={replyError.length > 0} helperText={replyError} required value={reply} onChange={(e:React.ChangeEvent<HTMLInputElement>) => setReply(e.target.value)} size="small" />
                    <Button disableElevation type="submit" variant="contained" size="large" style={{width: "150px"}} disabled={reply.length == 0}>
                        Add reply
                    </Button>
                </div>
            </form>
        </div>
    </div>

}

export default Comment