import { CheckBox, CheckBoxOutlineBlank, CloudUpload } from "@mui/icons-material"
import { Autocomplete, Button, CardMedia, Dialog, DialogActions, DialogContent, DialogTitle, Divider, TextField } from "@mui/material"
import axios from "axios"
import { useEffect, useRef, useState } from "react"
import { useAuthStore } from "../../store/userStore"

type CreateBlogFormProps = {
    open: boolean,
    setOpen: (val: boolean) => void,
	refreshBlogs: () => void,
    cities: City[],
    categories: Category[]
}

type FormData = {
    title: string,
    description: string,
    categoryIds: number[],
    cityId: number,
	series?: string
}

const CreateBlogForm = ({open, setOpen, refreshBlogs, cities, categories}: CreateBlogFormProps) => {
	const [imageURL, setImageURL] = useState<string>("");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [isCreating, setIsCreating] = useState(false);


    const fileInputRef = useRef<HTMLInputElement>(null);
	const {userId, token} = useAuthStore(store => store.auth)
	const [serieses, setSerieses] = useState<string[]>([])
	const [series, setSeries] = useState("")
    const [formData, setFormData] = useState<FormData>({
        title: "",
        description: "",
        categoryIds: [],
        cityId: NaN,
    });

	const [errorData, setErrorData] = useState({
		titleError: "",
		descriptionError: "",
		seriesError: ""
	})


    const handleClose = () => {
		setImageURL("")
		setSelectedFile(null)
		setErrorData({
			titleError: "",
			descriptionError: "",
			seriesError: ""
		})
		refreshBlogs()
        setOpen(false)
    }

	const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const validTypes = ["image/jpeg", "image/png", "image/gif"];

        if (!validTypes.includes(file.type)) {
            alert("Only JPG, PNG, or GIF files are allowed");
            return;
        }

        setSelectedFile(file)

        const imageUrl = URL.createObjectURL(file);
        setImageURL(imageUrl);
    };

	const validate = () => {
		let isValid = true

		let newErrors = {
			titleError: "",
			descriptionError: "",
			seriesError: ""
		}

		if (formData.title.length > 128) {
			newErrors.titleError = "Title cannot be more than 128 characters"
			isValid = false
		}

		if (formData.description.length > 1024) {
			newErrors.descriptionError = "Description cannot be more than 1024 characters"
			isValid = false
		}

		setErrorData(newErrors)

		return isValid
	}

	const handleSubmit = (e: React.SubmitEvent) => {
		e.preventDefault()
		if (!validate()) return
		setIsCreating(true)

		const payload = {
			...formData,
			...(series && { series })
		}

		axios.post("http://localhost:4941/api/v1/blogs", payload, {
			headers: {
				"X-Authorization": token
			}
		}).then((response) => {
			handleUploadPhoto(response.data)
			handleClose()
		}, (error) => {
			if (error.response) {
				if (error.response.statusText.includes("Series name already taken")) {
					setErrorData({
						titleError: "",
						descriptionError: "",
						seriesError: "A series with this name already exists"
					})
				}
			}
		}).finally(() => {
            setIsCreating(false)
        })
	}

	const handleUploadPhoto = ({blogId}) => {
		if (!selectedFile) return;
		axios.put("http://localhost:4941/api/v1/blogs/" + blogId + "/image", selectedFile, {
            headers: {
                "Content-Type": selectedFile.type,
                "X-Authorization": token
            }})
	}

	useEffect(() => {
		axios.get("http://localhost:4941/api/v1/users/" + userId + "/series")
			.then((response) => {
				setSerieses(response.data)
			}, (error) => {
				console.log(error)
			})
	}, [])

    return <Dialog maxWidth="lg" open={open} onClose={handleClose} fullWidth>
        <DialogTitle>Create New Blog</DialogTitle>
        <Divider />
        <DialogContent>
			<form id="blog-form" style={{display: "flex", flexDirection: "column", gap: "15px"}} onSubmit={handleSubmit}>
				<TextField error={errorData.titleError.length > 0} helperText={errorData.titleError} required name="title" label="Title" variant="outlined" onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData((prev) => ({...prev, title: e.target.value}))}/>
				<TextField error={errorData.descriptionError.length > 0} helperText={errorData.descriptionError} multiline required name="description" label="Description" variant="outlined" onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData((prev) => ({...prev, description: e.target.value}))}/>
				<Autocomplete
					multiple
					options={categories}
					limitTags={2}
					disableCloseOnSelect
					getOptionLabel={(option) => option.name}
					onChange={(_, value) => setFormData((prev) => ({...prev, categoryIds: value.map((c) => c.categoryId)}))}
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
					style={{ width: "100%" }}
					renderInput={(params) => (
						<TextField required={(formData.categoryIds.length < 1)} {...params} label={"Categories" + (((formData.categoryIds.length >= 1) ? " *": ""))} />
					)}
					/>
				<Autocomplete
					options={cities}
					getOptionLabel={(option) => option.name}
					onChange={(_, value) => setFormData((prev) => ({...prev, cityId:value ? value.cityId : null}))}
					renderInput={(params) => <TextField required {...params} label="City" />}
				/>
				<Autocomplete
					freeSolo
					options={serieses}
					onInputChange={(_, value) => setSeries(value)}
					onChange={(_, value) => setSeries(value)}
					renderInput={(params) => <TextField error={errorData.seriesError.length > 0} helperText={errorData.seriesError} {...params} label="Series" />}
				/>
				<Button
					variant="contained"
					disableElevation
					startIcon={<CloudUpload />}
					sx={{alignSelf: "flex-start"}}
					onClick={() => {
						fileInputRef.current?.click()
					}}
					>
					Attach Blog Picture
					</Button>
				<input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.gif"
                    hidden
                    onChange={(e) => {
                        const file = e.target.files?.[0]
						if (!file) {
							return
						}
						handleFileChange(e)
                        }}
                />
				{imageURL &&
				<CardMedia
					image={imageURL}
					sx={{
                        width: 400,
                        height: 400,
                        alignSelf: "flex-start",
                        objectFit: "cover",
                    }}
				 />}
          </form>
        </DialogContent>
        <DialogActions>
          <Button disableElevation variant="contained" color="error" onClick={handleClose}>Cancel</Button>
          <Button disableElevation variant="contained" type="submit" form="blog-form" disabled={isCreating}>
            {isCreating ? "Creating" : "Create"}
          </Button>
        </DialogActions>
    </Dialog>
}

export default CreateBlogForm