import jwt from "jsonwebtoken";
import AdminUser from "../model/AdminUserModel.js";
import { debugError } from '../utils/logger.js';

const protectRoute = async (req, res, next) => {
    try {
        // Ensure cookie-parser middleware is used in the app
        const token = req.cookies?.jwt;

        if (!token) {
            return res.status(401).json({ error: 'Authentication required' });
        }

        // Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_STRING);
        if (!decoded) {
            return res.status(401).json({ error: 'Invalid token' });
        }

        // Find user by decoded userId
        const user = await AdminUser.findOne({ _id: decoded.id }).select('-password');
        if (!user) {
            return res.status(404).json({ error: 'No user found' });
        }

        // Attach user to the request
        req.AdminUser = user;
        next();
    } catch (err) {
        debugError('Error in protectRoute:', err);
        res.cookie('jwt', '', {
            maxAge: 0,
            httpOnly: true,
            secure: process.env.APP_ON === 'production',
            sameSite: process.env.APP_ON === 'production' ? 'none' : 'lax',
            path: '/',
        });
        return res.status(401).json({ error: 'Session expired' });
    }
};

export default protectRoute;
