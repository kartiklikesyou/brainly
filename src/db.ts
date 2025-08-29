import mongoose, { Mongoose } from "mongoose";
import {model, Schema} from "mongoose";
import dotenv from "dotenv";
import { required } from "zod/v4/core/util.cjs";
dotenv.config();
mongoose.connect(process.env.MONGODB_URI as string)


const UserSchema = new Schema({
    username : {type : String, required : true, unique : true},
    password : {type : String, required : true}
})
export const UserModel = model("User", UserSchema);


const contentTypes = ['image', 'video', 'article', 'audio']
const ContentSchema = new Schema({
    title: { type: String, required: true },
    link: { type: String, required: true },
    type: { type: String, enum: contentTypes, required: true },
    userId: { type: mongoose.Types.ObjectId, ref: 'User', required: true },
    tags: [{ type: mongoose.Types.ObjectId, ref: 'Tag' }]
})
export const ContentModel = model("Content",ContentSchema);


const LinkSchema = new Schema ({
    hash : {type : String , required : true},
    userId : {type : mongoose.Types.ObjectId, ref : "User", required: true, unique : true}
})
export const LinkModel = model("Link",LinkSchema)

const TagSchema = new Schema({
  title: { type: String, required: true, unique: true }
});
const Tag = mongoose.model('Tag', TagSchema);