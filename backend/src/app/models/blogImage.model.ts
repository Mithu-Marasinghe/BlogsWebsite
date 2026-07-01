import { RowDataPacket } from "mysql2";
import { getPool } from "../../config/db";
import { fs } from "mz";

const getBlogImage = async (blogId: number): Promise<{ code: number } | { mimeType: string, imageData: Buffer }> => {
        const conn = await getPool().getConnection();

    const blogQuery = 'SELECT id, image_filename FROM blog WHERE id = ?';
    const [blogRows] = await conn.query<RowDataPacket[]>(blogQuery, [blogId]);
    if (blogRows.length === 0) {
        conn.release();
        return { code: 404 };
    }

    const filename = blogRows[0].image_filename;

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
}

const putBlogImage = async (blogId: number, token: string, imageData: Buffer, contentType: string): Promise<{ code: number }> => {
    const conn = await getPool().getConnection();
    const authQuery = 'SELECT id FROM user WHERE auth_token = ?';
    const [authRows] = await conn.query<RowDataPacket[]>(authQuery, [token]);
    if (authRows.length === 0) {
        conn.release();
        return { code: 401 };
    }
    const existingImageQuery = 'SELECT image_filename, creator_id FROM blog WHERE id = ?';
    const [existingImageRows] = await conn.query<RowDataPacket[]>(existingImageQuery, [blogId]);

    if (existingImageRows.length === 0) {
        conn.release();
        return { code: 404 };
    }

    if (authRows[0].id !== existingImageRows[0].creator_id) {
        conn.release();
        return { code: 403 };
    }

    const hadExistingImage = existingImageRows[0].image_filename !== null;

    const filename = `blog_${blogId}_${Date.now()}${contentType === "image/jpeg" ? ".jpg" : contentType === "image/png" ? ".png" : ".gif"}`;
    const filePath = `./storage/images/${filename}`;
    await fs.writeFile(filePath, imageData);

    const updateQuery = 'UPDATE blog SET image_filename = ? WHERE id = ?';
    await conn.query(updateQuery, [filename, blogId]);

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

export { getBlogImage, putBlogImage };