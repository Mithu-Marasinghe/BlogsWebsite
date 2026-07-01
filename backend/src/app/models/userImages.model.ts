import { RowDataPacket } from "mysql2";
import { getPool } from "../../config/db";
import { fs } from "mz";

const getImage = async (id: number): Promise<{ code: number } | { imageData: Buffer; mimeType: string }> => {
    const conn = await getPool().getConnection();

    const userQuery = 'SELECT id FROM user WHERE id = ?';
    const [userRows] = await conn.query<RowDataPacket[]>(userQuery, [id]);
    if (userRows.length === 0) {
        conn.release();
        return { code: 404 };
    }

    const query = 'SELECT image_filename FROM user WHERE id = ?';
    const [imageRows] = await conn.query<RowDataPacket[]>(query, [id]);
    conn.release();
    if (imageRows.length === 0) {
        return { code: 404 };
    }
    const filename = imageRows[0].image_filename;

    if (!filename) {
        return { code: 404 };
    }

    try {
        const imageData = await fs.readFile(`./storage/images/${filename}`);
        let mimeType = "image/jpeg";
        if (filename.endsWith(".png")) mimeType = "image/png";
        if (filename.endsWith(".gif")) mimeType = "image/gif";
        return { imageData, mimeType };
    } catch (error) {
        console.log(error);
        return { code: 404 };
    }
};

const putImage = async (userId: number, token: string, imageData: Buffer, contentType: string): Promise<{ code: number }> => {
    const conn = await getPool().getConnection();
    const authQuery = 'SELECT id FROM user WHERE auth_token = ?';
    const [authRows] = await conn.query<RowDataPacket[]>(authQuery, [token]);
    if (authRows.length === 0) {
        conn.release();
        return { code: 401 };
    }
    if (authRows[0].id !== userId) {
        conn.release();
        return { code: 403 };
    }

    const existingImageQuery = 'SELECT image_filename FROM user WHERE id = ?';
    const [existingImageRows] = await conn.query<RowDataPacket[]>(existingImageQuery, [userId]);

    const hadExistingImage = existingImageRows[0].image_filename !== null;

    const filename = `user_${userId}_${Date.now()}${contentType === "image/jpeg" ? ".jpg" : contentType === "image/png" ? ".png" : ".gif"}`;
    const filePath = `./storage/images/${filename}`;
    await fs.writeFile(filePath, imageData);

    const updateQuery = 'UPDATE user SET image_filename = ? WHERE id = ?';
    await conn.query(updateQuery, [filename, userId]);

    if (hadExistingImage) {
        try {
            await fs.unlink(`./storage/images/${existingImageRows[0].image_filename}`);
        } catch (err) {
            console.error(`Failed to delete old image file: ${err}`);
        } 
        conn.release();
        return { code: 200 };
    }
    conn.release();
    return { code: 201 };
}

const deleteImage = async (userId: number, token: string): Promise<{ code: number }> => {
    const conn = await getPool().getConnection();
    const authQuery = 'SELECT id FROM user WHERE auth_token = ?';
    const [authRows] = await conn.query<RowDataPacket[]>(authQuery, [token]);
    if (authRows.length === 0) {
        conn.release();
        return { code: 401 };
    }
    if (authRows[0].id !== userId) {
        conn.release();
        return { code: 403 };
    }

    const existingImageQuery = 'SELECT image_filename FROM user WHERE id = ?';
    const [existingImageRows] = await conn.query<RowDataPacket[]>(existingImageQuery, [userId]);

    if (!existingImageRows[0].image_filename) {
        conn.release();
        return { code: 404 };
    }

    try {
        await fs.unlink(`./storage/images/${existingImageRows[0].image_filename}`);
    } catch (err) {
        console.error(`Failed to delete image file: ${err}`);
    }

    const updateQuery = 'UPDATE user SET image_filename = NULL WHERE id = ?';
    await conn.query(updateQuery, [userId]);

    conn.release();
    return { code: 200 };
}

export {getImage, putImage, deleteImage}