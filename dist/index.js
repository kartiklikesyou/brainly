"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = require("./db");
const bcrypt_1 = __importDefault(require("bcrypt"));
const zod_1 = require("zod");
const dotenv_1 = __importDefault(require("dotenv"));
const util_1 = require("./util");
const middleware_1 = require("./middleware");
const cors_1 = __importDefault(require("cors"));
dotenv_1.default.config();
const JWT_SECRET = process.env.jwt_secret;
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use((0, cors_1.default)());
app.post("/api/v1/signup", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const signupSchema = zod_1.z.object({
            username: zod_1.z.string().min(3).max(20),
            password: zod_1.z.string().min(8).max(20).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/).regex(/[^A-Za-z0-9]/)
        });
        const validatedData = signupSchema.safeParse(req.body);
        if (!validatedData.success) {
            return res.status(411).json({
                message: "Error in Inputs"
            });
        }
        const { username, password } = validatedData.data;
        const existingUser = yield db_1.UserModel.findOne({ username });
        if (existingUser) {
            return res.status(403).json({
                message: "User already exists with this username"
            });
        }
        const hashedPassword = yield bcrypt_1.default.hash(password, 10);
        yield db_1.UserModel.create({
            username: username,
            password: hashedPassword
        });
        res.status(200).json({
            message: "You are signed up"
        });
    }
    catch (e) {
        res.status(500).json({
            message: "Server Error"
        });
    }
}));
app.post("/api/v1/signin", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const signinSchema = zod_1.z.object({
            username: zod_1.z.string().min(3).max(20),
            password: zod_1.z.string().min(8).max(20).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/).regex(/[^A-Za-z0-9]/)
        });
        const validatedData = signinSchema.safeParse(req.body);
        if (!validatedData.success) {
            return res.status(400).json({
                message: "Error in Inputs"
            });
        }
        const { username, password } = validatedData.data;
        const foundUser = yield db_1.UserModel.findOne({ username });
        if (!foundUser || !foundUser.password) {
            return res.status(401).json({
                message: "Wrong UserName"
            });
        }
        const comparePassword = yield bcrypt_1.default.compare(password, foundUser.password);
        if (!comparePassword) {
            return res.status(401).json({
                message: "Wrong Password"
            });
        }
        const token = jsonwebtoken_1.default.sign({
            userId: foundUser._id,
            username: foundUser.username
        }, JWT_SECRET);
        res.status(200).json({
            message: "You are signed in",
            token: token
        });
    }
    catch (e) {
        res.status(500).json({
            message: "Server Error"
        });
    }
}));
app.post("/api/v1/content", middleware_1.userMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, link, type } = req.body;
        const newContent = yield db_1.ContentModel.create({
            title,
            link,
            type,
            userId: req.userId,
            tags: []
        });
        res.status(201).json({
            msg: "Content Added",
            Content: {
                id: newContent.id,
                title: newContent.title,
                link: newContent.link,
                type: newContent.type,
                tags: newContent.tags,
            }
        });
    }
    catch (e) {
        res.status(500).json({
            msg: "Internal Server Error"
        });
    }
}));
app.get("/api/v1/content", middleware_1.userMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const content = yield db_1.ContentModel.find({
            userId: req.userId
        }).populate("userId", "username");
        res.status(200).json({
            msg: content
        });
    }
    catch (e) {
        res.status(500).json({
            msg: "Internal Server Error"
        });
    }
}));
app.delete("/api/v1/content", middleware_1.userMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { contentId } = req.body;
        if (!contentId) {
            return res.status(400).json({
                msg: "Content ID is required"
            });
        }
        const deletedContent = yield db_1.ContentModel.findOneAndDelete({
            _id: contentId,
            userId: req.userId
        });
        if (!deletedContent) {
            return res.status(404).json({
                msg: "Content not found or unauthorized"
            });
        }
        res.status(200).json({
            msg: "Content deleted",
            deletedContent: {
                id: deletedContent._id,
                title: deletedContent.title
            }
        });
    }
    catch (e) {
        res.status(500).json({
            msg: "Internal Server Error"
        });
    }
}));
app.post("/api/v1/brain/share", middleware_1.userMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { share } = req.body;
        const existingLink = yield db_1.LinkModel.findOne({
            userId: req.userId
        });
        if (existingLink) {
            return res.json({
                msg: existingLink.hash
            });
        }
        if (share) {
            const hash = (0, util_1.random)(10);
            yield db_1.LinkModel.create({
                userId: req.userId,
                hash: hash
            });
            return res.json({
                hash: hash
            });
        }
        yield db_1.LinkModel.deleteOne({
            userId: req.userId
        });
        res.json({
            msg: "Updated Sharable Link"
        });
    }
    catch (e) {
        res.status(500).json({
            msg: "Internal Servor Error"
        });
    }
}));
app.get("/api/v1/brain/:hash", middleware_1.userMiddleware, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { hash } = req.params;
        const link = yield db_1.LinkModel.findOne({
            hash
        });
        if (!link) {
            return res.status(404).json({
                msg: "Incorrect Input"
            });
        }
        const content = yield db_1.ContentModel.find({
            userId: link.userId
        });
        const user = yield db_1.UserModel.findById(link.userId);
        if (!user) {
            return res.status(404).json({
                msg: "User not found"
            });
        }
        res.status(200).json({
            username: user.username,
            content: content
        });
    }
    catch (e) {
        res.status(500).json({
            msg: "Internal Server Error"
        });
    }
}));
app.listen(3000);
