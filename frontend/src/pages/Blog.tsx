import { Box, CardMedia, Chip, Divider, IconButton, Tooltip, Typography } from "@mui/material";
import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom"
import defaultBlogPhoto from "../assets/default-blog-photo.jpg";
import { LocationOn, Bookmark, Chat, Edit, Delete} from "@mui/icons-material";
import CommentList from "../components/Comments/CommentList";
import BlogItem from "../components/Blogs/BlogItem";
import { useAuthStore } from "../store/userStore";
import EditBlogForm from "../components/Blogs/EditBlogForm";
import DeleteBlogForm from "../components/Blogs/DeleteBlogForm";
import BlogReactions from "../components/Blogs/BlogReactions";
import UserSection from "../components/Models/UserSection";


const Blog = () => {
    const [blog, setBlog] = useState<Blog>()
    const [imageURL, setImageURL] = useState("")
    const [refresh, setRefresh] = useState(false)
    const [cities, setCities] = useState<City[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [similarBlogs, setSimilarBlogs] = useState<Blog[]>([])
    const [creatorImageURL, setCreatorImageURL] = useState("")
    const {userId} = useAuthStore(store => store.auth)
    const [openEditDialog, setOpenEditDialog] = useState(false)
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
    const date: Date = blog ? (new Date(blog.creationDate)) : (new Date())

    const deleteEnabled = blog ? blog.numberOfUniqueCommenters <= 0 : false;
    const isOwner = blog ? blog.creatorId === userId : false;

    const refreshBlog = () => {
        setRefresh(!refresh)
    }

    const {id} = useParams();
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
        axios.get("http://localhost:4941/api/v1/blogs/" + id)
            .then((response) => {
                setBlog(response.data)
            }, (error) => {
                console.log(error)
            })
        axios.get("http://localhost:4941/api/v1/blogs/" + id + "/image", {
            responseType: "blob"
        })
            .then((response) => {
                const url = URL.createObjectURL(response.data);
                setImageURL(url);
            }, (error) => {
                setImageURL("")
                console.log(error)
            })
    }, [id, refresh])

    useEffect(() => {
        if (!blog) return;
        axios.get("http://localhost:4941/api/v1/users/" + blog.creatorId + "/image", {
            responseType: "blob"
        })
            .then((response) => {
                const url = URL.createObjectURL(response.data);
                setCreatorImageURL(url);
            }, () => {
                setCreatorImageURL("");
            })
        
        const categoryParams = new URLSearchParams()
        blog.categoryIds.forEach(categoryId => {
            categoryParams.append("categoryIds", String(categoryId));
        }); 
        Promise.all([
            axios.get(`http://localhost:4941/api/v1/blogs?creatorId=${blog.creatorId}`),
            axios.get(`http://localhost:4941/api/v1/blogs?${categoryParams.toString()}`),
            axios.get(`http://localhost:4941/api/v1/blogs?cityIds=${blog.cityId}`)
        ])
        .then(([creatorRes, categoryRes, cityRes]) => {
            const allBlogs: Blog[] = [
                ...creatorRes.data.blogs,
                ...categoryRes.data.blogs,
                ...cityRes.data.blogs
            ];

            const unique = Array.from(  
                new Map(allBlogs.filter(b => b.blogId != blog.blogId).map(b => [b.blogId, b])).values()
            );

            setSimilarBlogs(unique);
        })
        .catch(console.error);
        
    }, [blog, userId])

    return (
        blog ? 
            <div>
                <div className="pageRoot" style={{display: "flex", flexDirection: "row", gap: "25px"}}>
                    <CardMedia
                        component="img"
                        image={imageURL || defaultBlogPhoto}
                        sx={{
                            height: "550px",
                            width: "550px",
                            objectFit: "cover"
                        }}
                        />
                    <Divider 
                        orientation="vertical" 
                        flexItem />
                    <div style={{display: "flex", flexDirection: "column", flex: 1}}>
                        <div style={{display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center"}}>
                            <Typography variant="h2" align="left" sx={{paddingBottom: "10px"}}>{blog.title}</Typography>
                            {isOwner &&
                            <div style={{display: "flex", gap: "10px"}}>                         
                                <IconButton sx={{width: "40px", minWidth: 0, backgroundColor: "rgb(252, 173, 2)", color: "black", borderRadius: "5px", "&:hover": {backgroundColor: "rgb(194, 133, 2)"}}} onClick={() => setOpenEditDialog(true)}>
                                    <Edit />
                                </IconButton>
                                <Tooltip title="Cannot delete as there are one or more comments on this blog" disableHoverListener={deleteEnabled}>
                                    <span>
                                    <IconButton disabled={!deleteEnabled} sx={{width: "40px", minWidth: 0, backgroundColor: "red", color: "black", borderRadius: "5px", "&:hover": {backgroundColor: "#c00000ff"}}} onClick={() => setOpenDeleteDialog(true)}>
                                        <Delete />
                                    </IconButton>
                                    </span>
                                </Tooltip>
                            </div>}
                            <EditBlogForm open={openEditDialog} setOpen={setOpenEditDialog} blog={blog} blogImageURL={imageURL} refreshBlog={refreshBlog} cities={cities} categories={categories}/>
                            <DeleteBlogForm open={openDeleteDialog} setOpen={setOpenDeleteDialog} blogId={blog.blogId}/>
                        </div>
                        <div style={{display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", width: "100%", paddingBottom: "15px"}}>
                            <div style={{display: "flex", flexDirection: "column", gap: "10px", alignItems: "flex-start"}}>
                                <div style={{display: "flex", flexDirection: "row", gap: "10px"}}>
                                    {categories
                                        .filter(category => blog.categoryIds.includes(category.categoryId))
                                        .map(category => 
                                            <Chip key={category.categoryId} label={category.name} />       
                                    )}
                                </div>
                                <Typography>
                                    <LocationOn sx={{ fontSize: 15     }}/>
                                    {" " + cities.find((city) => city.cityId == blog.cityId)?.name}
                                </Typography>
                                {blog.series &&
                                <Typography>
                                    <Bookmark sx={{ fontSize: 15 }}/>
                                    {" Series: " + blog.series}
                                </Typography>}
                                 <Typography>
                                    <Chat sx={{ fontSize: 15 }}/>
                                    {" " + blog.numberOfUniqueCommenters + " Unique Commenter" + ((blog.numberOfUniqueCommenters == 0 || blog.numberOfUniqueCommenters > 1) ? "s" : "")}
                                </Typography>
                            </div>
                        <div style={{display: "flex", flexDirection: "column", alignItems: "flex-end",}}>
                                <div style={{display: "flex", flexDirection: "row", alignItems: "flex-end"}}>
                                    <Divider 
                                        orientation="vertical" 
                                        flexItem
                                        sx={{ mr: 2 }} />
                                    <div style={{display: "flex", flexDirection: "column", alignItems: "flex-end"}}>
                                        <UserSection imageURL={creatorImageURL} firstName={blog.creatorFirstName} lastName={blog.creatorLastName} userId={blog.creatorId} />
                                        <Typography variant="caption" align="left">{date.toLocaleString(
                                            undefined, {
                                            dateStyle: "medium",
                                            timeStyle: "short"
                                            
                                        })}</Typography>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <Divider sx={{width: "100%"}} />
                        <Typography variant="body1" align="left" sx={{paddingTop: "10px"}}>{blog.description}</Typography>
                    </div>
                </div>
                <BlogReactions isOwner={isOwner} blogId={blog.blogId}/>
                <div style={{padding:"40px", paddingTop: "20px", display: "flex", flexDirection: "column",}}>
                    <Divider sx={{width: "100%"}} />
                    <Typography variant="h4" align="left" sx={{paddingTop: "10px"}}>
                        Comments                    
                    </Typography>
                    <Divider component="div" sx={{paddingTop: "10px", width: "100%"}} />
                    <CommentList blogId={id ?? "-1"} refreshBlog={refreshBlog}/>
                    
                </div>
                <div style={{padding:"40px", paddingTop: "20px", display: "flex", flexDirection: "column", alignItems: "flex-start"}}>
                    <Divider sx={{width: "100%"}} />
                    <Typography variant="h4" sx={{paddingTop: "10px"}}>
                        Similar Blogs                    
                    </Typography>
                    <Divider component="div" sx={{paddingTop: "10px", width: "100%"}} />     
                    <Box sx={{display: "flex", overflowX: "auto", gap: "2px", pb: 1, maxWidth: "100%",
                        scrollBehavior: "smooth",
                        "&::-webkit-scrollbar": {
                            height: 8,
                        }, "&::-webkit-scrollbar-track": {
                            backgroundColor: "#f1f1f1",
                            borderRadius: 5,
                        }, "&::-webkit-scrollbar-thumb": {
                            backgroundColor: "#bdbdbd",
                            borderRadius: 5,
                        }, "&::-webkit-scrollbar-thumb:hover": {
                            backgroundColor: "#9e9e9e",
                        },}}>
                        <div style={{paddingTop: "10px", display: "flex", flexDirection: "row", gap: "20px"}}>
                            {similarBlogs && categories && cities && similarBlogs
                                .map((blog) => <BlogItem key={blog.blogId} blog={blog} cities={cities} categories={categories} />)}
                        </div>        
                    </Box>       
                </div>
            </div>

        : <p>Loading...</p>
    )

}

export default Blog