# BlogsWebsite

Frontend and Backend implementation for a Blog Website that allows registered users to manager their own blogs, interact with other users blog's and much more!

Currently not deployed.

# Website

## Blog Search

Once the website is hosted, you will be directed to the blog search page. This provides search/filter functionality to browse through all available blogs. You do not have to be registered!

![Blog Search](readmeImages/image.png)

You can register and log in to identify yourself as a user, allowing you to react and comment on other users blogs!

![Register Form](readmeImages/image-2.png)

The default blog page allows you to react and comment to other users or your own blog. You can also see a list of related blogs at the bottom of the page with their respective authors and creation dates.

![Default Blog Page](readmeImages/image-3.png)

# Backend

## Running locally

1. Use `npm install` to populate the `node_modules/` directory with up-to-date packages
2. Create a file called `.env`, following the instructions in the section below
3. Create a mySQL database with the name that you set in the `.env` file
   **Note - This database will have to match the specific format**
4. Run `npm run start` or `npm run debug` to start the server
5. The server will be accessible on `http://localhost:4941`

### `.env` file

Create a `.env` file in the root directory of this project including the following information (note that you will need
to create the database first in phpMyAdmin):

```
SENG365_MYSQL_HOST=localhost
SENG365_MYSQL_USER=user123
SENG365_MYSQL_PASSWORD=password
SENG365_MYSQL_DATABASE=abc123_s365
```

_An `example.env` file is provided in the root directory of this project that you can rename and use as a template for your own._

# Frontend

## Running locally

1. Use `npm install` to populate the `node_modules/` directory with up-to-date packages
2. Run `npm run dev` to start the server
3. The server will be accessible on `http://localhost:5173`
