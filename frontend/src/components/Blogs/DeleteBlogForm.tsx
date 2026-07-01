import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Divider } from "@mui/material"
import axios from "axios"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuthStore } from "../../store/userStore"

type DeleteBlogFormProps = {
    open: boolean,
    setOpen: (val: boolean) => void
    blogId: number
}

const DeleteBlogForm = ({open, setOpen, blogId}: DeleteBlogFormProps) => {
    const [isDeleting, setIsDeleting] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const navigate = useNavigate()
    const {token} = useAuthStore(store => store.auth)

    const handleClose = () => {
        setOpen(false)
    }

    const handleDelete = () => {
        setIsDeleting(true)
        axios.delete("http://localhost:4941/api/v1/blogs/" + blogId, {
            headers: {
                "X-Authorization": token
            }
        })
            .then(() => {
                navigate("/")
            }, (error) => {
                console.log(error)
                if (error.response && error.response.statusText.includes("Cannot delete a blog that has comments posted")) {
                    setErrorMessage("Cannot delete a blog that has comments posted")
                }
            }).finally(() => {
                setIsDeleting(false)
            })
    }

    return <Dialog 
        open={open}
        onClose={handleClose}>
            <DialogTitle>Delete Blog</DialogTitle>
            <Divider />
                <DialogContent>
                    <DialogContentText>
                        Are you sure you would like to delete this blog? This action is irreversible.
                    </DialogContentText>
                    <DialogContentText color="error">
                        {errorMessage}
                    </DialogContentText>
            </DialogContent>
            <Divider />
            <DialogActions>
                <Button disableElevation variant="contained" color="primary" onClick={handleClose}>Cancel</Button>
                <Button disableElevation variant="contained" color="error" disabled={isDeleting} onClick={handleDelete}>
                    {isDeleting ? "Deleting" : "Delete"}
                </Button>
            </DialogActions>
    </Dialog>
}

export default DeleteBlogForm