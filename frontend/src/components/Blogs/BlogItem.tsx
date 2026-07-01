import { Card, CardContent, CardMedia, Chip, Divider, Typography } from "@mui/material"
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"
import defaultBlogPhoto from "../../assets/default-blog-photo.jpg";
import LocationIcon from "@mui/icons-material/LocationOn"
import UserSection from "../Models/UserSection";

type BlogItemProps = {
    blog: Blog,
    cities: City[],
    categories: Category[],
}

const BlogItem = ({ blog, cities, categories}: BlogItemProps) => {
    const navigate = useNavigate()
    const [blogImageURL, setblogImageURL] = useState("")
    const [creatorimageURL, setCreatorImageURL] = useState("")
    const date: Date = blog ? (new Date(blog.creationDate)) : (new Date())

    useEffect(() => {
        axios.get("http://localhost:4941/api/v1/blogs/" + blog.blogId + "/image", {
                responseType: "blob"
            })
            .then((response) => {
                const url = URL.createObjectURL(response.data);
                setblogImageURL(url);
            }, () => {
                setblogImageURL("");
            })

        axios.get("http://localhost:4941/api/v1/users/" + blog.creatorId + "/image", {
            responseType: "blob"
        })
        .then((response) => {
            const url = URL.createObjectURL(response.data);
            setCreatorImageURL(url);
        }, () => {
            setCreatorImageURL("");
        })

    }, [blog])

    return (<div style={{textAlign: "left", cursor: "pointer"}} onClick={() => navigate("/blogs/" + blog.blogId)}>
                <Card variant="outlined">
                    <CardContent>
                        <div style={{display: "flex", flexDirection: "row", gap: "20px"}}>
                            <CardMedia
                                component="img"
                                image={blogImageURL || defaultBlogPhoto}
                                sx={{
                                    width: 200,
                                    height: 200,
                                    objectFit: "cover"
                                }}
                            />
                            <Divider orientation="vertical" flexItem />
                            <div style={{display: "flex", flexDirection: "row", flex: 1, gap: "40px"}}>
                                <div style={{display: "flex", flexDirection: "column" ,gap: "5px"}}>
                                    <Typography variant="h5">
                                        {blog.title}
                                    </Typography>
                                    <Typography>
                                        <LocationIcon sx={{ fontSize: 15 }}/>
                                        {cities.find(city => city.cityId == blog.cityId)?.name}
                                        <br />
                                    </Typography>
                                    <div style={{display: "flex", flexDirection: "row", gap: "10px"}}>
                                        {categories
                                            .filter(category => blog.categoryIds.includes(category.categoryId))
                                            .map(category => 
                                                <Chip key={category.categoryId} label={category.name} />       
                                        )}
                                    </div>
                                    <Typography>
                                        {blog.numReactions + " Reaction" + ((blog.numReactions > 1 || blog.numReactions == 0) ? "s" : "" )}
                                    </Typography>
                                </div>
                                <div style={{marginLeft: "auto", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "flex-end"}}>
                                    <UserSection imageURL={creatorimageURL} firstName={blog.creatorFirstName} lastName={blog.creatorLastName} userId={blog.creatorId} clickable={false}/>
                                    <Typography variant="caption" align="left">{date.toLocaleString(
                                            undefined, {
                                            dateStyle: "medium",
                                            timeStyle: "short"
                                            
                                        })}</Typography>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>)

}

export default BlogItem