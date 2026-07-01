import {create} from 'zustand'

interface RefreshNavBarState {
    refresh: boolean;
    setRefresh: () => void;
}

export const useRefreshNavbar = create<RefreshNavBarState>((set) => ({
    refresh: false,
    setRefresh: () =>
        set((state) => ({
        refresh: !state.refresh,
    })),
}))
