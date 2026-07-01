import { Navigate, Outlet, } from "react-router-dom"
import { useAuthStore } from "../../store/userStore"


const PublicOnly = () => {
    const {token} = useAuthStore(store => store.auth)
    
    if (token) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />
}

export default PublicOnly