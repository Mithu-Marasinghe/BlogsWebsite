import {getPool} from "../../config/db";
import Logger from "../../config/logger";
import {OkPacket, QueryResult, ResultSetHeader, RowDataPacket} from "mysql2";
import { hash, compare } from "../services/passwords";
import { generateToken } from "../services/tokens";

const registerUser = async(user: RegisterRequest): Promise<number> => {
    Logger.info(`Adding user ${user.email} to the database`);
    const conn = await getPool().getConnection();
    const query = 'insert into user (email, first_name, last_name, password) values ( ?, ?, ?, ? )';
    const hashedPassword = await hash(user.password);

    const [ result ] = await conn.query<ResultSetHeader>( query, [ user.email, user.firstName, user.lastName, hashedPassword] );
    conn.release();
    return result.insertId;
}

const loginUser = async(user: LoginRequest): Promise<{ userId: number; token: string } | null> => {
    Logger.info(`Logging in user ${user.email}`);
    const conn = await getPool().getConnection();
    const query = 'select id, password from user where email = ?';

    const [ rows ] = await conn.query<RowDataPacket[]>( query, [ user.email ] );
    if (rows.length === 0) {
        return null;
    }

    const userId = rows[0].id;
    const hashedPassword: string = rows[0].password;
    const isPasswordValid = await compare(user.password, hashedPassword);

    if (!isPasswordValid) {
        return null;
    }

    const token = generateToken();

    const updateQuery = 'update user set auth_token = ? where id = ?';
    await conn.query<ResultSetHeader>( updateQuery, [ token, userId ] );

    conn.release();
    return { userId, token };
};

const logoutUser = async(token: string): Promise<boolean> => {
    Logger.info(`Logging out user with token ${token}`);
    const conn = await getPool().getConnection();
    const query = 'update user set auth_token = null where auth_token = ?';
    const [ result ] = await conn.query<ResultSetHeader>( query, [ token ] );
    conn.release();
    return result.affectedRows > 0;
};

const getUserById = async(userId: number, token: string): Promise<{ email?: string; firstName: string; lastName: string } | null> => {
    Logger.info(`Getting user with id ${userId}`);
    const conn = await getPool().getConnection();
    const authQuery = 'select id, email, first_name, last_name from user where auth_token = ?';
    
    const [ authRows ] = await conn.query<RowDataPacket[]>( authQuery, [ token ] );
    if (authRows.length !== 0 && authRows[0].id == userId) {
        conn.release();
        return  { email: authRows[0].email, firstName: authRows[0].first_name, lastName: authRows[0].last_name}
    }


    const query = 'select first_name, last_name from user where id = ?';
    const [rows] = await conn.query<RowDataPacket[]>( query, [ userId ] );
    conn.release();
    if (rows.length === 0) {
        return null;
    }
    return { firstName: rows[0].first_name, lastName: rows[0].last_name };
}

const editUser = async(userId: number, token: string, updateData: { email?: string; firstName?: string; lastName?: string; password?: string, currentPassword?: string }): Promise<{ success: boolean; code: number }> => {
    Logger.info(`Editing user with id ${userId}`);
    const conn = await getPool().getConnection();
    const authQuery = 'select id, password from user where auth_token = ?';
    const [ authRows ] = await conn.query<RowDataPacket[]>( authQuery, [ token ] );
    if (authRows.length === 0 || authRows[0].id !== userId) {
        conn.release();
        return { success: false, code: 401 };
    }
    const fields: string[] = [];
    const values: any[] = [];
    if (updateData.password) {
        const verifyPassword = await compare(updateData.currentPassword, authRows[0].password);
        if (!verifyPassword) {
            conn.release();
            return { success: false, code: 401 };
        }
        
        const isSamePassword = await compare(updateData.password, authRows[0].password);

        if (isSamePassword) {
            conn.release();
            return { success: false, code: 403 };
        }
        const hashedPassword = await hash(updateData.password);
        fields.push('password = ?');
        values.push(hashedPassword);
    }

    if (updateData.email) {
        fields.push('email = ?');
        values.push(updateData.email);
    }
    if (updateData.firstName) {
        fields.push('first_name = ?');
        values.push(updateData.firstName);
    }
    if (updateData.lastName) {
        fields.push('last_name = ?');
        values.push(updateData.lastName);
    }
    if (fields.length === 0) {
        conn.release();
        return { success: true, code: 200 };
    }

    const query = `update user set ${fields.join(', ')} where id = ?`;
    values.push(userId);
    await conn.query<ResultSetHeader>( query, values );
    conn.release();

    return { success: true, code: 200 };
}

export { registerUser, loginUser, logoutUser, getUserById, editUser }