"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const JWT_SECRET = process.env.jwt_secret;
const userMiddleware = (req, res, next) => {
    const header = req.headers.authorization;
    if (!header) {
        return res.status(403).json({
            msg: "Authorization header missing"
        });
    }
    try {
        const decodedId = jsonwebtoken_1.default.verify(header, JWT_SECRET);
        req.userId = decodedId.userId;
        next();
    }
    catch (e) {
        res.status(403).json({
            msg: "Invalid Token"
        });
    }
};
exports.userMiddleware = userMiddleware;
