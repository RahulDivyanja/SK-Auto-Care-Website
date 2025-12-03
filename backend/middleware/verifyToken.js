import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export const verifyToken = (req, res, next) => {
    // support cookie names `access_token` or `token`, or Authorization header
    const cookieToken = req.cookies?.access_token || req.cookies?.token;
    const header = req.headers["authorization"];
    const headerToken = header && header.startsWith("Bearer ") ? header.split(" ")[1] : undefined;
    const token = cookieToken || headerToken;

    if (!token) {
        return res.status(401).json({ message: "Access Denied: No Token Provided" });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, payload) => {
        if (err) {
            return res.status(403).json({ message: "Invalid or expired token" });
        }
        // attach user payload to request for downstream use
        req.user = payload;
        // keep legacy `req.admin` for existing routes that expect it
        req.admin = payload;
        next();
    });
};

export const verifyAdmin = (req, res, next) => {
    verifyToken(req, res, () => {
        const payload = req.user || req.admin;
        if (payload && (payload.isAdmin === true || payload.role === "admin")) {
            return next();
        }
        return res.status(403).json({ message: "Admins only!" });
    });
};