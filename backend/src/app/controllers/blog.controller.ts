import * as schemas from "../resources/schemas.json";
import * as blogs from '../models/blogs.model';
import {RequestHandler} from "express";
import Logger from "../../config/logger";
import { validate } from "../services/validator";

export const getAllBlogs: RequestHandler = async (req, res) => {
    const validation = await validate(schemas.blog_search, req.query);
    if (validation !== true) {
        res.status(400).send();
        return;
    }
    
    try {
        const token = req.header("X-Authorization");
        if (token) {
            req.query.token = token;
        }
        const result = await blogs.search_blogs(req.query);
        if ('code' in result) {
            res.status(result.code).send();
            return;
        }
        res.status(200).json(result);
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const getBlog: RequestHandler = async (req, res) => {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
        res.status(400).send();
        return;
    }

    try {
        const result = await blogs.get_blog(id);
        if (!result) {
            res.status(404).send();
            return;
        }
        res.status(200).send(result);
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const addBlog: RequestHandler = async (req, res) => {
    const token = req.header("X-Authorization");
    if (!token) {
        res.status(401).send();
        return;
    }

    const validation = await validate(schemas.blog_post, req.body);
    if (validation !== true) {
        res.status(400).send();
        return;
    }


    try {
        const result = await blogs.add_blog(req.body, token);
        if (!result.success) {
            res.status(result.code).send();
            return;
        }

        res.status(201).send({ blogId: result.code });
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const updateBlog: RequestHandler = async (req, res) => {
    const token = req.header("X-Authorization");
    if (!token) {
        res.status(401).send();
        return;
    }

    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
        res.status(400).send();
        return;
    }

    const validation = await validate(schemas.blog_patch, req.body);
    if (validation !== true) {
        res.status(400).send();
        return;
    }

    try {
        const result = await blogs.update_blog(id, req.body, token);
        if (!result.success) {
            res.status(result.code).send();
            return;
        }
        res.status(200).send();
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const deleteBlog: RequestHandler = async (req, res) => {
    const blogId = parseInt(String(req.params.id), 10);
    if (isNaN(blogId)) {
        res.status(400).send();
        return;
    }

    const token = req.header("X-Authorization");
    if (!token) {
        res.status(401).send();
        return;
    }
    try {
        const response = await blogs.delete_blog(blogId, token);
        res.status(response.code).send();
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const getCategories: RequestHandler = async(req, res): Promise<void> => {
    try {
        const response = await blogs.get_categories();
        res.status(200).json(response);
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const getCities: RequestHandler = async(req, res): Promise<void> => {
    try {
        const response = await blogs.get_cities();
        res.status(200).json(response);
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const getSeries: RequestHandler = async (req, res): Promise<void> => {
    const userId = parseInt(String(req.params.id), 10);
    if (isNaN(userId)) {
        res.status(400).send();
        return;
    }
    try {
        const response = await blogs.get_user_series(userId);
        if ('code' in response) {
            res.status(response.code).send();
            return;
        }
        res.status(200).json(response);
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}
