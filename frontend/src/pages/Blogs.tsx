import { Autocomplete, Button, Card, CardContent, Pagination, TextField, Typography } from "@mui/material"
import axios from "axios"
import React, { useEffect, useState } from "react"
import BlogList from "../components/Blogs/BlogList"
import { Add, CheckBox, CheckBoxOutlineBlank } from "@mui/icons-material"
import NumberField from "../components/Models/NumberField"
import CreateBlogForm from "../components/Blogs/CreateBlogForm"
import { useAuthStore } from "../store/userStore"

const PAGINATION_COUNT = 10

const sortingOptions: Sort[] = [
        {
            name: "Ascending alphabetically by title",
            code: "ALPHABETICAL_ASC"
        },
        {
            name: "Descending alphabetically by title",
            code: "ALPHABETICAL_DESC"
        },
        {
            name: "Ascending by number of reactions",
            code: "REACTIONS_ASC"
        },
        {
            name: "Descending by number of reactions",
            code: "REACTIONS_DESC"
        },
        {
            name: "Chronologically by creation date",
            code: "CREATED_ASC"
        },
        {
            name: "Reversed chronologically by creation date",
            code: "CREATED_DESC"
        }
    ]


const Blogs = () => {
    const [blogs, setBlogs] = useState<Blog[]>([])
    const [blogsCount, setBlogsCount] = useState<number>(0)
    const [cities, setCities] = useState<City[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [filter, setFilter] = useState<Filter>({cities: [], categories: [], numReactions: 0})
    const [sortBy, setSortBy] = useState<Sort>(sortingOptions[5])
    const [refresh, setRefresh] = useState(false)
    const [page, setPage] = useState(1)
    const [searchInput, setSearchInput] = useState<string>("")
    const [isSearching, setIsSearching] = useState<boolean>(false)
    const [open, setOpen] = useState<boolean>(false)
    const {token} = useAuthStore(store => store.auth)

    const handleClickOpen = () => {
        setOpen(true)
    }

    useEffect(() => {
        axios.get("http://localhost:4941/api/v1/blogs")
            .then((response) => {
                setBlogs(response.data.blogs.slice(0, 10))
                setBlogsCount(response.data.count)
            }, (error) => {
                console.log(error)
            })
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

    const refreshBlogs = () => {
        setRefresh(!refresh)
    }

    const handleSearch = () => {
        const params = new URLSearchParams()

        if (searchInput) params.set("q", searchInput);

        if (filter.cities) {
            filter.cities.forEach(city => {
                params.append("cityIds", String(city.cityId));
            });
        }
        if (filter.categories) {
            filter.categories.forEach(category => {
                params.append("categoryIds", String(category.categoryId));
            });
        }
        if (filter.numReactions) params.set("numReactions", String(filter.numReactions));

        if (sortBy) params.set("sortBy", sortBy.code);

        const startIndex = (page * PAGINATION_COUNT) - PAGINATION_COUNT;
        params.set("startIndex", String(startIndex));
        params.set("count", String(PAGINATION_COUNT));

        axios.get(`http://localhost:4941/api/v1/blogs?${params.toString()}`)
            .then((response) => {
                setBlogs(response.data.blogs)
                if (response.data.count != blogsCount) {
                    setPage(1)
                }
                setBlogsCount(response.data.count)
            }, (error) => {
                console.log(error)
            })
            .finally(() => {
                setIsSearching(false)
            })
        };

    useEffect(() => {
        handleSearch();
    }, [page, sortBy, refresh]);

    return (
        <div className="pageRoot">
            <form onSubmit={(e: React.SubmitEvent) => {
                e.preventDefault();
                setIsSearching(true)
                handleSearch()
            }}>
                <div className="blog-search" 
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px"
                    }}>
                    <TextField 
                        id="blog-search" 
                        label="Search Blog" 
                        variant="outlined" 
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}/>
                    <Card variant="outlined">
                        <CardContent>
                            <div style={{display: "flex", flexDirection: "column", gap: "10px", justifyContent: "space-evenly"}}>
                                <Typography variant="h5" align="left">Filters</Typography>
                                <div style={{display: "flex", flexDirection: "row", gap: "10px"}}>
                                    <Autocomplete
                                        multiple
                                        options={cities}
                                        limitTags={2}
                                        disableCloseOnSelect
                                        getOptionLabel={(option) => option.name}
                                        onChange={(_, value) => setFilter((prev) => ({...prev, cities: value}))}
                                        renderOption={(props, option, { selected }) => {
                                        const { key, ...optionProps } = props;
                                        const SelectionIcon = selected ? CheckBox : CheckBoxOutlineBlank;

                                        return (
                                        <li key={key} {...optionProps}>
                                            <SelectionIcon
                                            fontSize="small"
                                            style={{ marginRight: 8, padding: 9, boxSizing: 'content-box' }}
                                            />
                                            {option.name}
                                        </li>
                                        );
                                    }}
                                    style={{ width: "45%" }}
                                    renderInput={(params) => (
                                        <TextField {...params} label="Cities" />
                                    )}
                                    />
                                    <Autocomplete
                                        multiple
                                        options={categories}
                                        limitTags={2}
                                        disableCloseOnSelect
                                        getOptionLabel={(option) => option.name}
                                        onChange={(_, value) => setFilter((prev) => ({...prev, categories: value}))}
                                        renderOption={(props, option, { selected }) => {
                                        const { key, ...optionProps } = props;
                                        const SelectionIcon = selected ? CheckBox : CheckBoxOutlineBlank;

                                        return (
                                        <li key={key} {...optionProps}>
                                            <SelectionIcon
                                            fontSize="small"
                                            style={{ marginRight: 8, padding: 9, boxSizing: 'content-box' }}
                                            />
                                            {option.name}
                                        </li>
                                        );
                                    }}
                                    style={{ width: "45%" }}
                                    renderInput={(params) => (
                                        <TextField {...params} label="Categories" />
                                    )}
                                    />
                                    <NumberField onValueChange={(value) => {
                                    setFilter((prev) => ({...prev, numReactions: value ?? 0}))
                                    }} label="Reaction number" min={0} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Button type="submit" variant="contained" disabled={isSearching}>
                        {isSearching ? "Searching..." : "Search"}
                    </Button>
                </div>
            </form>
            <div style={{display: "flex", flexDirection: "row", gap: "10px", paddingTop: "20px"}}>
                <div>
                    {token && <>
                    <Button variant="contained" onClick={handleClickOpen}>
                        <Add />
                        <Typography variant="h5" sx={{padding: "5px"}}>Create Blog</Typography>
                    </Button>
                    <CreateBlogForm 
                        open={open} 
                        setOpen={setOpen}
                        refreshBlogs={refreshBlogs}
                        cities={cities}
                        categories={categories} />
                    </>}
                </div>
                <div style={{flex: 1}}>
                    <div style={{display: "flex", flexDirection: "column", gap: "10px", alignItems: "flex-end"}}>
                        <Autocomplete
                            disablePortal
                            disableClearable
                            size="small"
                            value={sortBy}
                            onChange={(_, value) => {setSortBy(value)}}
                            options={sortingOptions}
                            getOptionLabel={(option) => option.name}
                            sx={{ width: 400 }}
                            renderInput={(params) => <TextField {...params} label="Sort By" />}
                        />
                    </div>
                    <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: "20px" }}>
                        <Pagination
                            page={page}
                            count={Math.ceil(blogsCount / PAGINATION_COUNT)}
                            shape="rounded"
                            onChange={(_, value) => setPage(value)}
                        />
                    </div>
                </div>
            </div>

            <BlogList blogList={blogs} cities={cities} categories={categories} />
            {BlogList.length > 0 && page == (Math.ceil(blogsCount / PAGINATION_COUNT)) && <Typography color="error" sx={{padding: "20px"}}>This is the end of the search</Typography>}
            <div style={{ display: "flex", justifyContent: "center", paddingTop: "20px" }}>
                <Pagination
                    page={page}
                    count={Math.ceil(blogsCount / PAGINATION_COUNT)}
                    shape="rounded"
                    onChange={(_, value) => setPage(value)}
                />
            </div>
        </div>
    )
}

export default Blogs