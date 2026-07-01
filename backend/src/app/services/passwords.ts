import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

const hash = async (password: string): Promise<string> => {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    return Promise.resolve(hashedPassword);
}

const compare = async (password: string, comp: string): Promise<boolean> => {
    const isMatch = await bcrypt.compare(password, comp);
    return Promise.resolve(isMatch);
}

export {hash, compare}
