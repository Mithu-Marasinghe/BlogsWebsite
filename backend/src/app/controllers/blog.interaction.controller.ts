import Logger from "../../config/logger";
import * as blogInteractions from '../models/blogInteractions.model';
import {RequestHandler} from "express";
import * as schemas from "../resources/schemas.json";
import { validate } from "../services/validator";


export const getAllBlogReactions: RequestHandler = async (req, res) => {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
        res.status(400).send();
        return;
    }
    try {
        const response = await blogInteractions.getAllReactions(id);
        if (!response) {
            res.status(404).send();
            return;
        }
        res.status(200).json(response);
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const reactToBlog: RequestHandler = async (req, res) => {
    const validation = await validate(schemas.blog_react, req.body);
    if (validation !== true) {
        res.status(400).send();
        return;
    }
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
        res.status(400).send();
        return;
    }
    try {
        const token = req.header("X-Authorization");

        if (!token) {
            res.status(401).send();
            return;
        }
        const response = await blogInteractions.reactToBlog(req.body.reaction, id, token);
        res.status(response.code).send();
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const deleteReactionFromBlog: RequestHandler = async (req, res) => {
    const blogId = parseInt(String(req.params.id), 10);
    if (isNaN(blogId)) {
        res.status(400).send();
        return;
    }
    try {
        const token = req.header("X-Authorization");
        if (!token) {
            res.status(401).send();
            return;
        }
        const response = await blogInteractions.deleteReactionFromBlog(blogId, token);
        res.status(response.code).send();
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const getAllBlogComments: RequestHandler = async (req, res) => {
    const blogId = parseInt(String(req.params.id), 10);
    if (isNaN(blogId)) {
        res.status(400).send();
        return;
    }
    try {
        const response = await blogInteractions.getAllBlogComments(blogId);
        if ('code' in response) {
            res.status(response.code).send();
        } else {
            res.status(200).json(response);
        }
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const addCommentToBlog: RequestHandler = async (req, res) => {
    const validation = await validate(schemas.blog_comment_post, req.body);
    if (validation !== true) {
        res.status(400).send();
        return;
    }

    const blogId = parseInt(String(req.params.id), 10);
    if (isNaN(blogId)) {
        res.status(400).send();
        return;
    }
    try {
        const token = req.header("X-Authorization");
        if (!token) {
            res.status(401).send();
            return;
        }
        const response = await blogInteractions.addCommentToBlog(blogId, token, req.body.comment, req.body.parentId); 
        res.status(response.code).send();
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}
