import { RowDataPacket, ResultSetHeader } from "mysql2";
import { getPool } from "../../config/db";

enum Reaction {
    REACTION_1,
    REACTION_2,
    REACTION_3,
    REACTION_4,
    REACTION_5
}

const getAllReactions = async (blogId: number): Promise<{ userId: number; reaction: string }[] | null> => {
    const conn = await getPool().getConnection();
    const blogQuery = 'SELECT id FROM blog WHERE id = ?';
    const [ blogRows ] = await conn.query<RowDataPacket[]>( blogQuery, [ blogId ] );
        if (blogRows.length === 0) {
            conn.release();
            return null;
        }

    const query = 'select user_id as userId, reaction from blog_reactions where blog_id = ?';
    const [rows] = await conn.query(query, [blogId]);
    conn.release();
    return rows as { userId: number; reaction: string }[];
}

const reactToBlog = async (reaction: Reaction, blogId: number, token: string): Promise<{code: number}> => {
    const conn = await getPool().getConnection();

    const blogQuery = 'SELECT id, creator_id FROM blog WHERE id = ?';
    const [ blogRows ] = await conn.query<RowDataPacket[]>( blogQuery, [ blogId ] );
        if (blogRows.length === 0) {
            conn.release();
            return { code: 404 };
        }

    const userQuery = 'SELECT id FROM user WHERE auth_token = ?';
    const [userRows] = await conn.query<RowDataPacket[]>(userQuery, [token]);
    if (userRows.length === 0) {
        conn.release();
        return { code: 401 };
    }

    // Check if the user is the creator of the blog
    if (blogRows[0].creator_id === userRows[0].id) {
        conn.release();
        return { code: 403 }; 
    }

    const userId = userRows[0].id;
    const query = 'INSERT INTO blog_reactions (user_id, blog_id, reaction) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE reaction = VALUES(reaction)';
    const [result] = await conn.query(query, [userId, blogId, reaction]);
    conn.release();
    return { code: 200 };   
}

const deleteReactionFromBlog = async (blogId: number, token: string): Promise<{code: number}> => {
    const conn = await getPool().getConnection();

    const blogQuery = 'SELECT id FROM blog WHERE id = ?';
    const [ blogRows ] = await conn.query<RowDataPacket[]>( blogQuery, [ blogId ] );
        if (blogRows.length === 0) {
            conn.release();
            return { code: 404 };
        }

    const userQuery = 'SELECT id FROM user WHERE auth_token = ?';
    const [userRows] = await conn.query<RowDataPacket[]>(userQuery, [token]);
    if (userRows.length === 0) {
        conn.release();
        return { code: 401 };
    }

    const userId = userRows[0].id;
    const query = 'DELETE FROM blog_reactions WHERE user_id = ? AND blog_id = ?';
    const [result] = await conn.query<ResultSetHeader>(query, [userId, blogId]);
    conn.release();
    if (result.affectedRows === 0) {
        return { code: 403 };
    }
    return { code: 200 };
}

const getAllBlogComments = async (blogId: number): Promise<CommentGetResponse[] | {code: number}> => {
    const conn = await getPool().getConnection();
    const blogQuery = 'SELECT id FROM blog WHERE id = ?';
    const [ blogRows ] = await conn.query<RowDataPacket[]>( blogQuery, [ blogId ] );
        if (blogRows.length === 0) {
            conn.release();
            return { code: 404 };
        }

    const query = 'SELECT blog_comments.id as commentId, user_id as commenterId, comment, timestamp, parent_id as parentId, user.first_name as commenterFirstName, user.last_name as commenterLastName FROM blog_comments JOIN user ON blog_comments.user_id = user.id WHERE blog_id = ? ORDER BY timestamp DESC';
    const [rows] = await conn.query<RowDataPacket[]>(query, [blogId]);
    conn.release();
    return rows as CommentGetResponse[];
}

const addCommentToBlog = async (blogId: number, token: string, comment: string, parentId: number): Promise<{code: number}> => {
    const conn = await getPool().getConnection();
    const blogQuery = 'SELECT id FROM blog WHERE id = ?';
    const [ blogRows ] = await conn.query<RowDataPacket[]>( blogQuery, [ blogId ] );
    if (blogRows.length === 0) {
        conn.release();
        return { code: 404 };
    }

    const userQuery = 'SELECT id FROM user WHERE auth_token = ?';
    const [userRows] = await conn.query<RowDataPacket[]>(userQuery, [token]);
    if (userRows.length === 0) {
        conn.release();
        return { code: 401 };
    }

    const commentQuery = 'SELECT parent_id as doubleParent FROM blog_comments WHERE id = ?';
    const [commentRows] = await conn.query<RowDataPacket[]>(commentQuery, [parentId]);
    if (commentRows.length > 0 && commentRows[0].doubleParent !== null) {
        conn.release();
        return { code: 403 };
    }

    const query = 'INSERT INTO blog_comments (user_id, blog_id, comment, parent_id) VALUES (?, ?, ?, ?)';
    await conn.query(query, [userRows[0].id, blogId, comment, parentId]);
    conn.release();
    return { code: 201 };
}

export { getAllReactions, reactToBlog, deleteReactionFromBlog, getAllBlogComments, addCommentToBlog };