import Logger from "../../config/logger";
import {RequestHandler} from "express";
import * as blogImage from '../models/blogImage.model';

export const getBlogImage: RequestHandler = async (req, res): Promise<void> => {
    const blogId = parseInt(String(req.params.id), 10);
    if (isNaN(blogId)) {
        res.status(400).send();
        return;
    }
    try {
        const response = await blogImage.getBlogImage(blogId);
        if ('code' in response) {
            res.status(response.code).send();
        } else {
            res.contentType(response.mimeType).status(200).send(response.imageData);
        }
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export const setBlogImage: RequestHandler = async (req, res): Promise<void> => {
    const blogId = parseInt(String(req.params.id), 10);
    if (isNaN(blogId)) {
        res.status(400).send();
        return;
    }
    const token= req.header("X-Authorization");
    if (!token) {
        res.status(401).send();
        return;
    }

    const contentType = req.header("Content-Type");
        if (!contentType || !['image/jpeg', 'image/png', 'image/gif'].includes(contentType)) {
            res.status(400).send();
            return;
        }
    try {
        const response = await blogImage.putBlogImage(blogId, token, req.body, contentType);
        res.status(response.code).send();
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}
