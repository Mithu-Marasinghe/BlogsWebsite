type Blog = {
    blogId: number,
    title: string,
    cityId: number,
    creatorId: number,
    creatorFirstName: string,
    creatorLastName: string,
    numReactions: number,
    categoryIds: number[],
    series: string,
    creationDate: string,
    description: string,
    numberOfUniqueCommenters: number,
}

type BlogImage = {
    blogId: number,
    imageURL: string
}

type BlogReaction = {
    userId: number,
    reaction: string
}

type BlogComment = {
    commentId: number,
    commenterId: number,
    comment: string,
    commenterFirstName: string,
    commenterLastName: string,
    timestamp: string,
    parentId: number | undefined
}