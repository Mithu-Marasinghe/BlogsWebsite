import {create} from 'zustand'

interface AuthState {
    auth: Auth;
    setAuth: (auth: Auth) => void;
    removeAuth: () => void;
}

const getLocalStorage = (key: string): Auth => JSON.parse(window.localStorage.getItem(key) as string);
const setLocalStorage = (key: string, value:Auth) => window.localStorage.setItem(key, JSON.stringify(value));
const removeLocalStorage = (key: string) => window.localStorage.removeItem(key);

export const useAuthStore = create<AuthState>((set) => ({
    auth: getLocalStorage('auth') || [],
    setAuth: (auth: Auth) => set(() => {
        setLocalStorage('auth', auth)
        return {auth: auth}
    }),
    removeAuth: () => set(() => {
        removeLocalStorage('auth')
        return {auth: []}
    })
}))
