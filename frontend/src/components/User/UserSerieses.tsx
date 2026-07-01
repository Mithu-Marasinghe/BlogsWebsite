import { Divider, Typography } from "@mui/material"
import axios from "axios"
import { useEffect, useState } from "react"
import BlogItem from "../Blogs/BlogItem"

type UserSeriesesProps = {
    userId: string,
    refresh: boolean

}

const UserSerieses = ({userId, refresh}: UserSeriesesProps) => {
    const [userSerieses, setUserSerieses] = useState<string[]>([])
    const [userBlogs, setUserBlogs] = useState<Blog[]>([])
    const [cities, setCities] = useState<City[]>([])
    const [categories, setCategories] = useState<Category[]>([])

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
    }, [])


    useEffect(() => {
        axios.get("http://localhost:4941/api/v1/users/" + userId + "/series")
            .then((response) => {
                setUserSerieses(response.data)
            })
            .catch((error) => {
                console.log(error)
            })
        axios.get("http://localhost:4941/api/v1/blogs/?creatorId=" + userId)
            .then((response) => {
                setUserBlogs(response.data.blogs)
            })
            .catch((error) => {
                console.log(error)
            })

    }, [userId, refresh])

    return <div style={{padding: "40px", display: "flex", flexDirection: "column", gap: "15px", }}>
            {((userSerieses.length != 0) || (userBlogs?.filter(b => !b.series).length != 0)) && <Typography variant="h3" align="left">Collection</Typography>}
            {userSerieses &&    
                (userSerieses.sort((a, b) => a.localeCompare(b)).map((series) => (
                    <div key={series} style={{display: "flex", flexDirection: "column", gap: "15px", width: "100%"}}>
                        <Divider sx={{width: "100%"}} />
                        <Typography align="left" variant="h6">{series}</Typography>
                        <Divider sx={{width: "100%"}}/>
                        {userBlogs.filter((b) => b.series == series).map((b) => (
                            <BlogItem key={b.blogId} blog={b} cities={cities} categories={categories} />
                        ))}
                    </div>
                )))
            }
            {(userBlogs.filter((b) => !b.series).length > 0) &&
            <div style={{display: "flex", flexDirection: "column", gap: "15px", width: "100%"}}>
                <Divider sx={{width: "100%"}} />
                <Typography align="left" variant="h6">No Series</Typography>
                <Divider sx={{width: "100%"}}/>
                {userBlogs.filter((b) => !b.series).map((b) => (
                    <BlogItem key={b.blogId} blog={b} cities={cities} categories={categories} />
                ))}
            </div>}
        </div>
}

export default UserSerieses