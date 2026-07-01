import * as schemas from "../resources/schemas.json";
import * as users from '../models/user.model';
import {RequestHandler} from "express";
import Logger from '../../config/logger';
import { validate } from "../services/validator";

const register: RequestHandler = async (req, res): Promise<void> => {
    const validation = await validate(schemas.user_register, req.body);
    if (validation !== true) {
        res.status(400).send();
        return;
    }

    try {
        const userId: number = await users.registerUser(req.body);
        res.status( 201 ).send({"userId": userId} );
        return;
    } catch (error) {
        Logger.error(error);
        if (error.code === "ER_DUP_ENTRY") {
            res.statusMessage = "Email already in use";
            res.status(403).send();
            return;
        }
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const login: RequestHandler = async (req, res): Promise<void> => {
    const validation = await validate(schemas.user_login, req.body);
    if (validation !== true) {
        res.status(400).send();
        return;
    }
    
    try {
        const result = await users.loginUser(req.body);
        if (!result) {
            res.status(401).send();
            return;
        }

        res.status(200).send({ userId: result.userId, token: result.token });
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const logout: RequestHandler = async (req, res): Promise<void> => {
    try {
        const token = req.header("X-Authorization");

        if (!token) {
            res.status(401).send();
            return;
        }

        const success = await users.logoutUser(token);
        if (!success) {
            res.status(401).send();
            return;
        }

        res.status(200).send();
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const view: RequestHandler = async (req, res): Promise<void> => {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
        res.status(400).send();
        return;
    }

    const token = req.header("X-Authorization");

    try {
        const user = await users.getUserById(id, token);
        if (!user) {
            res.status(404).send();
            return;
        }

        res.status(200).send(user);
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const update: RequestHandler = async (req, res): Promise<void> => {
    const id = parseInt(String(req.params.id), 10);

    const validation = await validate(schemas.user_edit, req.body);
    if (validation !== true || isNaN(id)) {
        res.status(400).send();
        return;
    }

    const token = req.header("X-Authorization");
    if (!token) {
        res.status(401).send();
        return;
    }
    
    try {
        const result = await users.editUser(id, token, req.body);
        if (!result.success) {
            res.status(result.code).send();
            return;
        }
        res.status(200).send();
        return;
    } catch (error) {
        Logger.error(error);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export {register, login, logout, view, update}
