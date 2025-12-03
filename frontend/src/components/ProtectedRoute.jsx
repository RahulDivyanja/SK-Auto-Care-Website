import { useEffect,useState } from "react";
import { Navigate } from "react-router-dom";
import API from "../services/api";

const ProtectedRoute = ({ children }) => {
    const [isVerified, setIsVerified] = useState(null);

    useEffect(() => {
        let mounted = true;

        const check = async () => {
            const token = localStorage.getItem("admin_token");
            if (!token) {
                if (mounted) setIsVerified(false);
                return;
            }

            try {
                // send Authorization header with the token from localStorage
                const res = await API.get("/check", {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (res.status === 200) {
                    // set default header for future requests
                    API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
                    if (mounted) setIsVerified(true);
                } else {
                    if (mounted) setIsVerified(false);
                }
            } catch (err) {
                if (mounted) setIsVerified(false);
                console.error("Token verification failed:", err);
            }
        };

        check();

        return () => {
            mounted = false;
        };
    }, []);

    if (isVerified === null) return <p>Loading...</p>;
    return isVerified ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoute;