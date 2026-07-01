import {RequestHandler} from "express";
import Logger from "../../config/logger";
import * as userImages from '../models/userImages.model';
import * as schemas from "../resources/schemas.json";
import { validate } from "../services/validator";

const getImage: RequestHandler = async (req, res): Promise<void> => {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
        res.status(400).send();
        return;
    }
    try {
        const response = await userImages.getImage(id);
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

const setImage: RequestHandler = async (req, res): Promise<void> => {
    const userId = parseInt(String(req.params.id), 10);
    if (isNaN(userId)) {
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
        const response = await userImages.putImage(userId, token, req.body, contentType);
        res.status(response.code).send();
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const deleteImage: RequestHandler = async (req, res): Promise<void> => {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
        res.status(400).send();
        return;
    }
    const token= req.header("X-Authorization");
    if (!token) {
        res.status(401).send();
        return;
    }
    try {
        const response = await userImages.deleteImage(id, token);
        res.status(response.code).send();
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export {getImage, setImage, deleteImage}
