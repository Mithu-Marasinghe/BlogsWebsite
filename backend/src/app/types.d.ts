type RegisterRequest = {
    email: string;
    firstName: string;
    lastName: string;
    password: string;
}

type LoginRequest = {
    email: string;
    password: string;
}

declare enum SortBy {
    ALPHABETICAL_ASC,
    ALPHABETICAL_DESC,
    REACTIONS_ASC,
    REACTIONS_DESC,
    CREATION_ASC,
    CREATION_DESC
}

type BlogSearchRequest = {
    startIndex: number;
    count: number;
    q: string;
    categoryIds: number[];
    cityIds: number[];
    numReactions: number;
    creatorId: number;
    sortBy: SortBy;
    interactedByMe: boolean;
}

type Blog = {
    blogId: number;
    title: string;
    cityId: number;
    creatorId: number;
    creatorFirstName: string;
    creatorLastName: string;
    numReactions: number;
    categoryIds: number[];
    series: string;
    creationDate: string;
    description: string;
    numberOfUniqueCommenters: number;
}

type GetAllBlog = {
    blogId: number;
    title: string;
    cityId: number;
    creatorId: number;
    creatorFirstName: string;
    creatorLastName: string;
    numReactions: number;
    categoryIds: number[];
    series: string;
    creationDate: string;
}

type GetAllBlogWithDescription = {
    blogId: number;
    title: string;
    cityId: number;
    creatorId: number;
    creatorFirstName: string;
    creatorLastName: string;
    numReactions: number;
    categoryIds: number[];
    series: string;
    creationDate: string;
    description: string;
}

type BlogPostRequest = {
    title: string;
    description: string;
    series: string;
    cityId: number;
    categoryIds: number[];
}

type CommentGetResponse = {
    commentId: number;
    commenterId: number;
    commenterFirstName: string;
    commenterLastName: string;
    comment: string;
    timestamp: string;
    parentId: number | null;
}

type BlogCategory = {
    categoryId: number;
    name: string;
}

type BlogCity = {
    cityId: number;
    name: string;
}

type SearchParams = {
    q?: string;
    categoryIds?: number[] | number;
    cityIds?: number[] | number;
    numReactions?: number;
    creatorId?: number;
    sortBy?: SortBy;
    startIndex?: number;
    count?: number;
    token?: string;
    interactedByMe?: boolean;
}