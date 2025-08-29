import { Request, Response, NextFunction } from "express";
import jwt, {JwtPayload} from "jsonwebtoken"
import dotenv from "dotenv";
dotenv.config();
const JWT_SECRET = process.env.jwt_secret as string

declare global{
    namespace Express{
        interface Request{
            userId?:String
        }
    }
}

interface AuthPayload extends JwtPayload {
    userId: String;
    username: String;
}


export const userMiddleware = (req : Request, res  : Response, next : NextFunction) => {
    const header = req.headers.authorization
    if(!header){
        return res.status(403).json({
            msg : "Authorization header missing"
        })
    }
    try {
        const decodedId = jwt.verify(header,JWT_SECRET) as AuthPayload
        req.userId = decodedId.userId
        next()
    }
    catch(e){
        res.status(403).json({
            msg : "Invalid Token"
        })
    }
}