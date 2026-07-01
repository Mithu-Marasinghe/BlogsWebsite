import {getPool} from "../../config/db";
import Logger from "../../config/logger";
import {OkPacket, QueryResult, ResultSetHeader, RowDataPacket} from "mysql2";

enum SortByEnum {
    ALPHABETICAL_ASC,
    ALPHABETICAL_DESC,
    REACTIONS_ASC,
    REACTIONS_DESC,
    CREATION_ASC,
    CREATION_DESC
}

const search_blogs = async(searchParams: SearchParams): Promise<{ blogs: GetAllBlog[], count: number} | {code: number} | any > => {
    Logger.info(`Searching blogs with parameters: ${JSON.stringify(searchParams)}`);
    const conn = await getPool().getConnection();
    const whereClauses: string[] = [];
    const queryParams: any[] = [];

    let sortyByClause: string = "STR_TO_DATE(b.creation_date, '%Y-%m-%d') DESC";

    if (searchParams.q) {
        whereClauses.push('(b.title LIKE ? OR b.description LIKE ?)');
        queryParams.push(`%${searchParams.q}%`, `%${searchParams.q}%`);
    }

    if (searchParams.numReactions) {
        whereClauses.push('(SELECT COUNT(*) FROM blog_reactions br WHERE br.blog_id = b.id) >= ?');
        queryParams.push(searchParams.numReactions);
    }

    if (searchParams.creatorId) {
        whereClauses.push('b.creator_id = ?');
        queryParams.push(searchParams.creatorId);
    }

    if (searchParams.categoryIds) {
        console.log(searchParams.categoryIds);
        if (Array.isArray(searchParams.categoryIds)) {
            const categoriesExistQuery = `SELECT id FROM category WHERE id IN (${searchParams.categoryIds.map(() => '?').join(',')})`;
            const [categoryRows] = await conn.query<RowDataPacket[]>(categoriesExistQuery, searchParams.categoryIds);
            if (categoryRows.length !== searchParams.categoryIds.length) {
                conn.release();
                return { code: 400 };
            }

            whereClauses.push(`EXISTS (SELECT 1 FROM blog_categories bc WHERE bc.blog_id = b.id AND bc.category_id IN (${searchParams.categoryIds.map(() => '?').join(',')}))`);
            queryParams.push(...searchParams.categoryIds);
        } else {
            const categoryExistQuery = 'SELECT id FROM category WHERE id = ?';
            const [categoryRows] = await conn.query<RowDataPacket[]>(categoryExistQuery, [searchParams.categoryIds]);
            if (categoryRows.length === 0) {
                conn.release();
                return { code: 400 };
            }

            whereClauses.push(`EXISTS (SELECT 1 FROM blog_categories bc WHERE bc.blog_id = b.id AND bc.category_id = ?)`);
            queryParams.push(searchParams.categoryIds);
        }
    }

    if (searchParams.cityIds) {
        console.log(searchParams.cityIds);
        if (Array.isArray(searchParams.cityIds)) {
            const citiesExistQuery = `SELECT id FROM city WHERE id IN (${searchParams.cityIds.map(() => '?').join(',')})`;
            const [cityRows] = await conn.query<RowDataPacket[]>(citiesExistQuery, searchParams.cityIds);
            if (cityRows.length !== searchParams.cityIds.length) {
                conn.release();
                return { code: 400 };
            }

            whereClauses.push(`b.city_id IN (${searchParams.cityIds.map(() => '?').join(',')})`);
            queryParams.push(...searchParams.cityIds);
        } else {
            const cityExistQuery = 'SELECT id FROM city WHERE id = ?';
            const [cityRows] = await conn.query<RowDataPacket[]>(cityExistQuery, [searchParams.cityIds]);
            if (cityRows.length === 0) {
                conn.release();
                return { code: 400 };
            }

            whereClauses.push(`b.city_id = ?`);
            queryParams.push(searchParams.cityIds);
        }
    }

    if (searchParams.interactedByMe) {
        const authQuery = 'SELECT id FROM user WHERE auth_token = ?';
        const [authRows] = await conn.query<RowDataPacket[]>(authQuery, [searchParams.token]);
        if (authRows.length === 0) {
            conn.release();
            return { code: 401 };
        }
        whereClauses.push(`
        (
            EXISTS ( SELECT 1 FROM blog_reactions br WHERE br.blog_id = b.id AND br.user_id = (SELECT id FROM user WHERE auth_token = ?))
            OR
            EXISTS (SELECT 1 FROM blog_comments bc WHERE bc.blog_id = b.id AND bc.user_id = (SELECT id FROM user WHERE auth_token = ?))
        )`);
        queryParams.push(searchParams.token, searchParams.token);
    }

    if (searchParams.sortBy) {
        console.log(`Sorting by ${searchParams.sortBy}`);
        const sortByValue = SortByEnum[searchParams.sortBy.toString() as keyof typeof SortByEnum];
        switch (sortByValue) {
            case SortByEnum.ALPHABETICAL_ASC:
                sortyByClause = "b.title ASC";
                break;
            case SortByEnum.ALPHABETICAL_DESC:
                sortyByClause = "b.title DESC";
                break;
            case SortByEnum.REACTIONS_ASC:
                sortyByClause = "(SELECT COUNT(*) FROM blog_reactions br WHERE br.blog_id = b.id) ASC";
                break;
            case SortByEnum.REACTIONS_DESC:
                sortyByClause = "(SELECT COUNT(*) FROM blog_reactions br WHERE br.blog_id = b.id) DESC";
                break;
            case SortByEnum.CREATION_ASC:
                sortyByClause = "STR_TO_DATE(b.creation_date, '%Y-%m-%d') ASC";
                break;
            case SortByEnum.CREATION_DESC:
                sortyByClause = "STR_TO_DATE(b.creation_date, '%Y-%m-%d') DESC";
                break;
            default:
                console.warn(`Invalid sortBy value: ${searchParams.sortBy}`);
                sortyByClause = "STR_TO_DATE(b.creation_date, '%Y-%m-%d') DESC";
        }
    }


    const blogQuery = `SELECT b.id as blogId, b.title, b.city_id as cityId, b.creator_id as creatorId, b.creation_date as creationDate, b.series, u.first_name as creatorFirstName, u.last_name as creatorLastName,
                    (SELECT COUNT(*) FROM blog_reactions br WHERE br.blog_id = b.id) AS numReactions,
                    (SELECT GROUP_CONCAT(category_id) FROM blog_categories bc WHERE bc.blog_id = b.id) AS categoryIds
                    FROM blog b
                    LEFT JOIN user u ON b.creator_id = u.id
                    WHERE 1=1
                    ${whereClauses.length > 0 ? 'AND ' + whereClauses.join(' AND ') : ''}
                    ORDER BY ${sortyByClause}, b.id ASC`;

    const [blogRows] = await conn.query<RowDataPacket[]>(blogQuery, queryParams);
    // const [countRows] = await conn.query<RowDataPacket[]>(countQuery, queryParams);
    conn.release();

    // Map the categoryIds from csv to required array
    blogRows.map((row) => {
        row.categoryIds = row.categoryIds ? row.categoryIds.split(',').map((id: string) => parseInt(id)) : [];
    });

    const count = blogRows.length;

    if (searchParams.startIndex) {
        blogRows.splice(0, searchParams.startIndex);
    }
    if (searchParams.count) {
        blogRows.splice(searchParams.count);
    }

    return {blogs: blogRows, count: count};
}


const add_blog = async(blog: BlogPostRequest, token: string): Promise<{success: boolean, code: number}> => {
    Logger.info(`Adding blog with title ${blog.title}`);
    const conn = await getPool().getConnection();
    const authQuery = 'select id from user where auth_token = ?';
    const [ authRows ] = await conn.query<RowDataPacket[]>( authQuery, [ token ] );
    
    if (authRows.length === 0) {
        conn.release();
        return { success: false, code: 401 };
    }

    const cityQuery = 'select id from city where id = ?';
    const [ cityRows ] = await conn.query<RowDataPacket[]>( cityQuery, [ blog.cityId ] );
    if (cityRows.length === 0) {
        conn.release();
        return { success: false, code: 400 };
    }

    if (blog.series) {
        const seriesQuery = `select creator_id from blog where series = ?`;
        const [seriesRows] = await conn.query<RowDataPacket[]>(seriesQuery, [blog.series]);
        
        if (seriesRows.length > 0 && seriesRows[0].creator_id !== authRows[0].id) {
            conn.release();
            return { success: false, code: 403 };
        }
}


    const query = 'insert into blog (title, description, series, city_id, creator_id, creation_date) values ( ?, ?, ?, ?, ?, NOW() )';
    const [ result ] = await conn.query<ResultSetHeader>( query, [ blog.title, blog.description, blog.series, blog.cityId, authRows[0].id ] );
    

    try {
        const categoryInsertQuery = 'insert into blog_categories (blog_id, category_id) values ?';
        const categoryValues = blog.categoryIds.map((categoryId) => [ result.insertId, categoryId ]);
        await conn.query<ResultSetHeader>( categoryInsertQuery, [ categoryValues ] );
    } catch (error) {
        Logger.error(error);
        conn.release();
        return { success: false, code: 400 };
    }
    
    conn.release();
    return { success: true, code: result.insertId };
}

const get_blog = async(blogId: number): Promise<Blog | null> => {
    Logger.info(`Getting blog with id ${blogId}`);
    const conn = await getPool().getConnection();
    const blogQuery = 'select id, title, city_id, creator_id, creation_date, description, series from blog where id = ?';
    const [ blogRows ] = await conn.query<RowDataPacket[]>( blogQuery, [ blogId ] );

    if (blogRows.length === 0) {
        conn.release();
        return null;
    }

    const creatorQuery = 'select first_name, last_name from user where id = ?';
    const [ creatorRows ] = await conn.query<RowDataPacket[]>( creatorQuery, [ blogRows[0].creator_id ] );

    const categoryQuery = 'select category_id from blog_categories where blog_id = ?';
    const [ categoryRows ] = await conn.query<RowDataPacket[]>( categoryQuery, [ blogId ] );

    const reactionsQuery = 'select count(*) as reactionCount from blog_reactions where blog_id = ?';
    const [ reactionsRows ] = await conn.query<RowDataPacket[]>( reactionsQuery, [ blogId ] );

    const commentersQuery = 'select count(distinct user_id) as commenterCount from blog_comments where blog_id = ?';
    const [ commentersRows ] = await conn.query<RowDataPacket[]>( commentersQuery, [ blogId ] );

    const blog = blogRows[0];
    return {
        blogId: blog.id,
        title: blog.title,
        cityId: blog.city_id,
        creatorId: blog.creator_id,
        creationDate: blog.creation_date,
        description: blog.description,
        series: blog.series,
        creatorFirstName: creatorRows[0].first_name,
        creatorLastName: creatorRows[0].last_name,
        numReactions: reactionsRows[0].reactionCount,
        categoryIds: categoryRows.map((row) => row.category_id),
        numberOfUniqueCommenters: commentersRows[0].commenterCount
    };

}

const update_blog = async(blogId: number, blog: BlogPostRequest, token: string): Promise<{ success: boolean, code: number }> => {
    Logger.info(`Updating blog with id ${blogId}`);
    const conn = await getPool().getConnection();
    const authQuery = 'select id from user where auth_token = ?';
    const [ authRows ] = await conn.query<RowDataPacket[]>( authQuery, [ token ] );
    if (authRows.length === 0) {
        conn.release();
        return { success: false, code: 401 };
    }

    const blogQuery = 'select creator_id, series from blog where id = ?';
    const [ blogRows ] = await conn.query<RowDataPacket[]>( blogQuery, [ blogId ] );
    if (blogRows.length === 0) {
        conn.release();
        return { success: false, code: 404 };
    }

    const fields: string[] = [];
    const values: any[] = [];

    if (blogRows[0].series && blog.series) {
        Logger.info(`Blog is part of series ${blogRows[0].series}`);
        conn.release();
        return { success: false, code: 400 };
    }

    if (blogRows[0].creator_id !== authRows[0].id) {
        conn.release();
        return { success: false, code: 403 };
    }

    if (blog.cityId) {
        fields.push('city_id = ?');
        values.push(blog.cityId); 

        const cityQuery = 'select id from city where id = ?';
        const [ cityRows ] = await conn.query<RowDataPacket[]>( cityQuery, [ blog.cityId ] );
        if (cityRows.length === 0) {
            conn.release();
            return { success: false, code: 400 };
        }
    }

    if (blog.title) {
        fields.push('title = ?');
        values.push(blog.title);
    }

    if (blog.description) {
        fields.push('description = ?');
        values.push(blog.description);
    }

    if (blog.series) {
        fields.push('series = ?');
        values.push(blog.series);
    }

    if (fields.length > 0) {
        const updateQuery = 'update blog set ' + fields.join(', ') + ' where id = ?';
        await conn.query<ResultSetHeader>( updateQuery, [ ...values, blogId ] );
    }

    if (blog.categoryIds?.length > 0) {
        const categoryDeleteQuery = 'delete from blog_categories where blog_id = ?';
        await conn.query<ResultSetHeader>( categoryDeleteQuery, [ blogId ] );

        try {
            const categoryInsertQuery = 'insert into blog_categories (blog_id, category_id) values ?';
            const categoryValues = blog.categoryIds.map((categoryId) => [ blogId, categoryId ]);
            await conn.query<ResultSetHeader>( categoryInsertQuery, [ categoryValues ] );
        } catch (error) {
            Logger.error(error);
            conn.release();
            return { success: false, code: 400 };
        }
    }

    return { success: true, code: 0 };

}

const delete_blog = async(blogId: number, token: string): Promise<{ code: number }> => {
    const conn = await getPool().getConnection();
    const authQuery = 'select id from user where auth_token = ?';
    const [ authRows ] = await conn.query<RowDataPacket[]>( authQuery, [ token ] );
    if (authRows.length === 0) {
        conn.release();
        return { code: 401 };
    }

    const blogQuery = 'select creator_id from blog where id = ?';
    const [ blogRows ] = await conn.query<RowDataPacket[]>( blogQuery, [ blogId ] );
    if (blogRows.length === 0) {
        conn.release();
        return { code: 404 };
    }

    if (blogRows[0].creator_id !== authRows[0].id) {
        conn.release();
        return { code: 403 };
    }

    const commentQuery = 'select id from blog_comments where blog_id = ?';
    const [ commentRows ] = await conn.query<RowDataPacket[]>( commentQuery, [ blogId ] );
    if (commentRows.length > 0) {
        conn.release();
        return { code: 403 };
    }

    const deleteQuery = 'delete from blog where id = ?';
    await conn.query<ResultSetHeader>( deleteQuery, [ blogId ] );
    conn.release();
    return { code: 200 };
};

const get_categories = async (): Promise<BlogCategory[]> => {
    const conn = await getPool().getConnection();
    const query = 'select id as categoryId, name from category';
    const [rows] = await conn.query<RowDataPacket[]>(query);
    conn.release();
    return rows as BlogCategory[];
}

const get_cities = async (): Promise<BlogCity[]> => {
    const conn = await getPool().getConnection();
    const query = 'select id as cityId, name from city';
    const [rows] = await conn.query<RowDataPacket[]>(query);
    conn.release();
    return rows as BlogCity[];
}

const get_user_series = async (userId: number): Promise<{ series: string }[] | { code: number }> => {
    const conn = await getPool().getConnection();
    const userQuery = 'SELECT id FROM user WHERE id = ?';
    const [userRows] = await conn.query<RowDataPacket[]>(userQuery, [userId]);
    if (userRows.length === 0) {
        conn.release();
        return { code: 404 };
    }

    const query = 'SELECT series FROM blog WHERE creator_id = ? AND series IS NOT NULL';
    const [rows] = await conn.query<RowDataPacket[]>(query, [userId]);
    conn.release();
    const series = rows.map((row) => row.series);
    return series;
}


export { search_blogs, add_blog, get_blog, update_blog, delete_blog, get_categories, get_cities, get_user_series };