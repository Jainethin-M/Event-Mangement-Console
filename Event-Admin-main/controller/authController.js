import bcrypt from 'bcryptjs';
import generateToken from '../utils/generateToken.js'
import AdminUser from '../model/AdminUserModel.js';
import { debugError, debugLog } from '../utils/logger.js';
import {
    isStrongPassword,
    isValidEmail,
    normalizeEmail,
    normalizeText,
} from '../utils/security.js';
import {
    checkRateLimit,
    clearRateLimit,
    registerRateLimitFailure,
} from '../utils/rateLimiter.js';

const authWindowMs = 10 * 60 * 1000;
const authLimit = 6;

export const signup = async(req,res) => {
    try {
        const username = normalizeText(req.body?.username || "");
        const email = normalizeEmail(req.body?.email || "");
        const password = req.body?.password || "";
        const rateKey = `signup:${req.ip}:${email || 'unknown'}`;
        const rateStatus = checkRateLimit({ key: rateKey, limit: authLimit, windowMs: authWindowMs });

        if (!rateStatus.allowed) {
            return res.status(429).json({ error: 'Too many signup attempts. Try again later.' });
        }

        if(username.length < 3 || username.length > 30){
            registerRateLimitFailure({ key: rateKey, windowMs: authWindowMs });
            return res.status(400).json({error : 'username must be 3 to 30 characters'})
        }
        // USER
        const ExistingUser = await AdminUser.findOne({username})
        if(ExistingUser){
            registerRateLimitFailure({ key: rateKey, windowMs: authWindowMs });
            return res.status(400).json({error : 'user exist'})
        }
        // EMAIL
        if(!isValidEmail(email)){
            registerRateLimitFailure({ key: rateKey, windowMs: authWindowMs });
            return res.status(400).json({error : 'invalid email'})
        }
        const ExistingEmail = await AdminUser.findOne({email})
        if(ExistingEmail){
            registerRateLimitFailure({ key: rateKey, windowMs: authWindowMs });
            return res.status(400).json({error : 'email exist'})
        }
        // PASSWORD
        if(!isStrongPassword(password)){
            registerRateLimitFailure({ key: rateKey, windowMs: authWindowMs });
            return res.status(400).json({error : 'password must include uppercase, lowercase and number'})
        }
        const salt = await bcrypt.genSalt(5);
        const encryptedPassword = await bcrypt.hash(password , salt);

        // CREATING USER
        const newUser = new AdminUser({
            username : username,
            password : encryptedPassword,
            email : email
        })
        
        if(newUser){
            
            await newUser.save();
            await generateToken(newUser._id,newUser.username, res);
            clearRateLimit(rateKey);
            return res.status(200).json({user : newUser.username})
        }else{
            registerRateLimitFailure({ key: rateKey, windowMs: authWindowMs });
            return res.status(400).json({error : 'invalid user data'})
        }


    } catch (err) {
        debugError('error in signup-authController : ',err)
        return res.status(500).json({error : 'invernal server error'})
    }
    
}
export const login = async(req,res) => {
    try {
        debugLog(req.body)
        const email = normalizeEmail(req.body?.email || "");
        const password = req.body?.password || "";
        const rateKey = `login:${req.ip}:${email || 'unknown'}`;
        const rateStatus = checkRateLimit({ key: rateKey, limit: authLimit, windowMs: authWindowMs });

        if (!rateStatus.allowed) {
            return res.status(429).json({ error: 'Too many login attempts. Try again later.' });
        }

        if(!isValidEmail(email)){
            registerRateLimitFailure({ key: rateKey, windowMs: authWindowMs });
            return res.status(400).json({error : 'invalid email'})
        }
        
        // FINDING THE USER
        const user = await AdminUser.findOne({email})
        
        if(!user ){
            registerRateLimitFailure({ key: rateKey, windowMs: authWindowMs });
            return res.status(401).json({error : 'invalid credentials'})
        }
        const pass = await bcrypt.compare(password , user?.password || '')
        if(!pass ){
            registerRateLimitFailure({ key: rateKey, windowMs: authWindowMs });
            return res.status(401).json({error : 'invalid credentials'})
        }
        clearRateLimit(rateKey);
        await generateToken(user._id , user.username, res);
        res.status(200).json({
            message : `logged in as ${user.username}`,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
            }
        })
       

    } catch (err) {
        debugError('error in login-authController : ',err)
        return res.status(500).json({error : 'invernal server error'})
    }
}
export const logout = async(req , res) =>{
    try {
        await res.cookie('jwt', '', { maxAge: 0, httpOnly: true, secure: process.env.APP_ON === 'production', path: '/' , sameSite: process.env.APP_ON === 'production' ? 'none' : 'lax' });
        res.status(200).json({message : 'logout success'})
    } catch (err) {
        debugError('error in logout-authController : ',err)
        return res.status(500).json({error : 'invernal server error'})
    }

}
export const getMe = async(req , res) =>{
    try {
        const user = await AdminUser.findOne({_id : req.AdminUser._id}).select('-password')
        res.status(200).json(user)
    } catch (err) {
        debugError('error in getme-authController : ',err)
        return res.status(500).json({error : 'invernal server error'})
    }

}
