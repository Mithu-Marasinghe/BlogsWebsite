import randToken from "rand-token";

const generateToken = (): string => {
    const token = randToken.generate(32);
    return token;
}   


export { generateToken }
