import axios from "axios"
import { useEffect, useState } from "react"
import Comment from "./Comment"
import { Button, TextField } from "@mui/material"
import { useAuthStore } from "../../store/userStore"

type CommentProps = {
    blogId: string
    refreshBlog: () => void
}

const CommentList = ({ blogId, refreshBlog }: CommentProps) => {
    const [comments, setComments] = useState<BlogComment[]>([])
    const [refresh, setRefresh] = useState(false)
    const [newComment, setNewComment] = useState("")
    const [commentError, setCommentError] = useState("")
    const {token} = useAuthStore(store => store.auth)

    useEffect(() => {
        if (blogId == "-1") return;
        axios.get("http://localhost:4941/api/v1/blogs/" + blogId + "/comments")
            .then((response) => {
                setComments(response.data)
            }, (error) => {
                console.log(error)
            })
    }, [blogId, refresh])

    useEffect(() => {
        refreshBlog()
    }, [refresh])

    const handleSubmit = (e: React.SubmitEvent) => {
        e.preventDefault()
        if (newComment.length > 512) {
            setCommentError("Reply cannot be more than 512 characters")
            return
        } else {
            setCommentError("")
        }

        if (!token) alert("Log in or Register to comment on blogs")
        axios.post("http://localhost:4941/api/v1/blogs/" + blogId + "/comments", {
            "comment": newComment,
            "parentId": null
        }, {
            headers: {
                "X-Authorization": token
            }
        }).then(() => {
            setNewComment("")
            setRefresh(!refresh)
        })
    }

    
    return (
        <div style={{paddingTop: "20px"}}>
            <form onSubmit={handleSubmit}>
                <div
                    style={{
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        gap: "10px",
                        paddingBottom: "15px"
                    }}
                >
                    <TextField error={commentError.length > 0} helperText={commentError} required value={newComment} onChange={(e:React.ChangeEvent<HTMLInputElement>) => setNewComment(e.target.value)} size="small" fullWidth />
                    <Button disableElevation type="submit" variant="contained" size="large" style={{width: "150px"}}>
                        Comment
                    </Button>
                </div>
            </form>
            {comments
                .filter((comment) => !comment.parentId)
                .sort((c1, c2) => c2.timestamp.localeCompare(c1.timestamp))
                .map((comment) => 
                    <Comment 
                        key={comment.commentId}
                        comment={comment} 
                        subComments={comments.filter((filteredComment) => filteredComment.parentId == comment.commentId)}
                        blogId={blogId}
                        setRefresh={setRefresh}
                        refresh={refresh}
                    />)}
        </div>
    )
}

export default CommentList