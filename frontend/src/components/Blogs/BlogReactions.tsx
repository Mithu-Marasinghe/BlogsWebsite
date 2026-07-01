import { Block, Favorite, QuestionMark, ThumbDown, ThumbUp } from "@mui/icons-material"
import { ToggleButton, ToggleButtonGroup, Tooltip } from "@mui/material"
import axios from "axios"
import { useAuthStore } from "../../store/userStore"
import { useEffect, useState } from "react"

type BlogReactionsProps = {
    isOwner: boolean
    blogId: number
}

const BlogReactions = ({isOwner, blogId}: BlogReactionsProps) => {
    const {userId, token} = useAuthStore(store => store.auth)
    const [reactions, setReactions] = useState<BlogReaction[]>([])
    const [reaction, setReaction] = useState<string | null>(null)
    const [refresh, setRefresh] = useState(false)


    useEffect(() => {
        axios.get("http://localhost:4941/api/v1/blogs/" + blogId + "/react")
            .then((response) => {
                setReactions(response.data)
                const r = response.data.find((r) => r.userId == userId)
                if (r) setReaction(r.reaction)
                else setReaction(null)
            }, (error) => {
                console.log(error)
            })
    }, [refresh])

    const handleReactionChange = (_: React.MouseEvent<HTMLElement>, newReaction: string | null) => {
        if (!token) {
            alert("Log in or Register to react to blogs")
            return
        }

        if (newReaction == null) {
            axios.delete("http://localhost:4941/api/v1/blogs/" + blogId + "/react", {
            headers: {
                "X-Authorization": token
                }
            })
            .finally(() => {setRefresh((prev) => (!prev))})
        } else {
            axios.post("http://localhost:4941/api/v1/blogs/" + blogId + "/react", 
            {
                "reaction": newReaction
            }, 
            {
                headers: {
                    "X-Authorization": token
                }
            })
            .finally(() => {setRefresh((prev) => (!prev))})
        }
        setReaction(newReaction);
    }
    
    return <div>
            <div style={{display: "flex", paddingLeft:"40px"}}>
                <Tooltip disableHoverListener={!isOwner} describeChild title="You cannot react to your own blog">
                    <ToggleButtonGroup color="info" value={reaction} onChange={handleReactionChange} disabled={isOwner} exclusive>
                        <ToggleButton value="REACTION_1" sx={{ display: "flex", gap: 0.75 }}><ThumbUp color="primary"/>{reactions.filter((r) => r.reaction=="REACTION_1").length} </ToggleButton>
                        <ToggleButton value="REACTION_2" sx={{ display: "flex", gap: 0.75 }}><ThumbDown color="primary"/> {reactions.filter((r) => r.reaction=="REACTION_2").length}</ToggleButton>
                        <ToggleButton value="REACTION_3" sx={{ display: "flex", gap: 0.75 }}><Favorite color="error" /> {reactions.filter((r) => r.reaction=="REACTION_3").length}</ToggleButton>
                        <ToggleButton value="REACTION_4" sx={{ display: "flex", gap: 0.75 }}><QuestionMark color="warning" /> {reactions.filter((r) => r.reaction=="REACTION_4").length}</ToggleButton>
                        <ToggleButton value="REACTION_5" sx={{ display: "flex", gap: 0.75 }}><Block color="error"/> {reactions.filter((r) => r.reaction=="REACTION_5").length}</ToggleButton>
                    </ToggleButtonGroup>
                </Tooltip>
            </div>
    </div>
}

export default BlogReactions