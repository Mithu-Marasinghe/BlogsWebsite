import BlogItem from "./BlogItem"

type BlogListProps = {
    blogList: Blog[],
    cities: City[],
    categories: Category[],
}


const BlogList = ({blogList, cities, categories}: BlogListProps) => {
    return <div style={{paddingTop: "10px", display: "flex", flexDirection: "column", gap: "20px"}}>
                {blogList.length > 0 ? (
                    blogList.map((blog, index) => (
                        <BlogItem key={index} blog={blog} cities={cities} categories={categories}/>)
                    )) : (<p style={{color: "red", paddingTop: "10px"}}>No Blogs for this Search</p>)}
            </div>
}

export default BlogList