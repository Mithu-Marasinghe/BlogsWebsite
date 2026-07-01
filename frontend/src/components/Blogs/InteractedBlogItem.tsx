import { useEffect, useState } from "react"
import BlogItem from "./BlogItem"
import axios from "axios"
import { Chip, Typography } from "@mui/material"

type InteractedBlogItemProps = {
    blog: Blog,
    cities: City[],
    categories: Category[],
    userId: number
}

const InteractedBlogItem = ({blog, cities, categories, userId}: InteractedBlogItemProps) => {
    const [hasReacted, setHasReacted] = useState<boolean>(false)
    const [hasCommented, setHasCommented] = useState<boolean>(false)

    useEffect(() => {
        axios.get("http://localhost:4941/api/v1/blogs/" + blog.blogId + "/react")
            .then((response) => {
                const res: BlogReaction[] = response.data
                if (res.find((r) => r.userId == userId)) setHasReacted(true)
            })
        axios.get("http://localhost:4941/api/v1/blogs/" + blog.blogId + "/comments")
            .then((response) => {
                const res: BlogComment[] = response.data
                if (res.find((r) => r.commenterId == userId)) setHasCommented(true)
            })
    }, [])

    return <div>
        <div style={{display: "flex", flexDirection: "row", gap: "10px", paddingBottom: "5px", justifyContent: "flex-start"}}>
            {(blog.creatorId == userId) && <Chip color="success" label="Created" />}
            {hasCommented && <Chip color="warning" label="Commented" />}
            {hasReacted && <Chip color="primary" label="Reacted" />}
        </div>
        <BlogItem key={blog.blogId} blog={blog} cities={cities} categories={categories}/>
    </div>
}

export default InteractedBlogItem