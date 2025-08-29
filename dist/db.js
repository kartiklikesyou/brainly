"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LinkModel = exports.ContentModel = exports.UserModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const mongoose_2 = require("mongoose");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
mongoose_1.default.connect(process.env.MONGODB_URI);
const UserSchema = new mongoose_2.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});
exports.UserModel = (0, mongoose_2.model)("User", UserSchema);
const contentTypes = ['image', 'video', 'article', 'audio'];
const ContentSchema = new mongoose_2.Schema({
    title: { type: String, required: true },
    link: { type: String, required: true },
    type: { type: String, enum: contentTypes, required: true },
    userId: { type: mongoose_1.default.Types.ObjectId, ref: 'User', required: true },
    tags: [{ type: mongoose_1.default.Types.ObjectId, ref: 'Tag' }]
});
exports.ContentModel = (0, mongoose_2.model)("Content", ContentSchema);
const LinkSchema = new mongoose_2.Schema({
    hash: { type: String, required: true },
    userId: { type: mongoose_1.default.Types.ObjectId, ref: "User", required: true, unique: true }
});
exports.LinkModel = (0, mongoose_2.model)("Link", LinkSchema);
const TagSchema = new mongoose_2.Schema({
    title: { type: String, required: true, unique: true }
});
const Tag = mongoose_1.default.model('Tag', TagSchema);
