import { Divider, Typography } from "@mui/material"
import axios from "axios"
import { useEffect, useState } from "react"
import { useAuthStore } from "../store/userStore"
import InteractedBlogItem from "../components/Blogs/InteractedBlogItem"

const MyBlogs = () => {
    const [interactedBlogs, setInteractedBlogs] = useState<Blog[]>([])
    const [cities, setCities] = useState<City[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const { userId, token } = useAuthStore(store => store.auth)

    useEffect(() => {
        axios.get("http://localhost:4941/api/v1/blogs/cities")
            .then((response) => {
                setCities(response.data)
            }, (error) => {
                console.log(error)
            })
        axios.get("http://localhost:4941/api/v1/blogs/categories")
            .then((response) => {
                setCategories(response.data)
            }, (error) => {
                console.log(error)
            })

        Promise.all([
            axios.get(`http://localhost:4941/api/v1/blogs?creatorId=${userId}`),
            axios.get(`http://localhost:4941/api/v1/blogs?interactedByMe=true`, {
                headers: {
                    "X-Authorization": token
            }})
        ])
        .then(([creatorRes, interactedRes]) => {
            const allBlogs: Blog[] = [
                ...creatorRes.data.blogs,
                ...interactedRes.data.blogs,
            ];

            const unique = Array.from(  
                new Map(allBlogs.map(b => [b.blogId, b])).values()
            );

            setInteractedBlogs(unique);
        })
        .catch(console.error);

    }, [])



    return <div style={{padding: "20px"}}>
        <Typography variant="h2" sx={{paddingBottom: "20px"}}>My Blogs</Typography>
        <Divider />
 
        {(interactedBlogs.length > 0) &&
        <div style={{display: "flex", flexDirection: "column", gap: "20px", paddingTop: "20px"}}>
            {interactedBlogs.map((blog) => 
                <InteractedBlogItem key={blog.blogId} blog={blog} cities={cities} categories={categories} userId={userId}/>
            )}
        </div>
        }
    </div>
}

export default MyBlogs