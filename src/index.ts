import express from "express";
import jwt from "jsonwebtoken";
import { ContentModel, LinkModel, UserModel } from "./db";
import bcrypt from "bcrypt";
import {z} from "zod";
import dotenv from "dotenv";
import {random} from "./util"
import { userMiddleware } from "./middleware";
import cors from "cors"
dotenv.config();
const JWT_SECRET = process.env.jwt_secret as string
const app = express();
app.use(express.json());
app.use(cors())

app.post("/api/v1/signup", async (req, res) => {
    try{
        const signupSchema = z.object ({
            username : z.string().min(3).max(20),
            password : z.string().min(8).max(20).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/).regex(/[^A-Za-z0-9]/)
        }) 

        const validatedData = signupSchema.safeParse(req.body)
        if(!validatedData.success){
            return res.status(411).json({
                message : "Error in Inputs"
            })
        }

        const { username,password } = validatedData.data

        const existingUser = await UserModel.findOne({username})
        if(existingUser){
            return res.status(403).json({
                message : "User already exists with this username"
            })
        } 

        const hashedPassword = await bcrypt.hash(password,10)

        await UserModel.create({
            username : username,
            password : hashedPassword
        });

        res.status(200).json({
            message : "You are signed up"
        })
    }
    catch(e){
        res.status(500).json({
            message : "Server Error"
        })
    }
})

app.post("/api/v1/signin", async(req, res) => {
    try{
        const signinSchema = z.object ({
            username : z.string().min(3).max(20),
            password : z.string().min(8).max(20).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/).regex(/[^A-Za-z0-9]/)
        }) 

        const validatedData = signinSchema.safeParse(req.body)
        if(!validatedData.success){
            return res.status(400).json({
                message : "Error in Inputs"
            })
        }

        const { username,password } = validatedData.data

        const foundUser = await UserModel.findOne({username})
        if(!foundUser || !foundUser.password){
            return res.status(401).json({
                message : "Wrong UserName"
            })
        } 

        const comparePassword = await bcrypt.compare(password,foundUser.password)
        if(!comparePassword){
            return res.status(401).json({
                message : "Wrong Password"
            })
        }

        const token = jwt.sign ({
            userId : foundUser._id,
            username : foundUser.username
        },JWT_SECRET)

        res.status(200).json({
            message : "You are signed in",
            token : token
        })

    }
    catch(e){
        res.status(500).json({
            message : "Server Error"
        })
    }
})

app.post("/api/v1/content",userMiddleware, async(req, res) => {
    try{
        const { title,link,type } = req.body;
        const newContent= await ContentModel.create({
            title,
            link,
            type,
            userId : req.userId,
            tags : []
        })


        res.status(201).json({ 
            msg : "Content Added",
            Content : {
                id: newContent.id,
                title: newContent.title,
                link: newContent.link,
                type: newContent.type,
                tags: newContent.tags,
            }
        })
    }
    
    catch (e){
        res.status(500).json({
            msg : "Internal Server Error"
        })
    }
})

app.get("/api/v1/content",userMiddleware, async(req, res) => {
    try {
        const content = await ContentModel.find({
            userId : req.userId
        }).populate("userId", "username")

        res.status(200).json({
            msg : content
        })
    }

    catch(e){
        res.status(500).json({
            msg : "Internal Server Error"
        })
    }
})

app.delete("/api/v1/content",userMiddleware, async(req, res) => {
    try{
        const {contentId} = req.body;
        if (!contentId) {
            return res.status(400).json({
                msg: "Content ID is required"
            });
        }

        const deletedContent = await ContentModel.findOneAndDelete({
            _id : contentId,
            userId : req.userId
        })
        if (!deletedContent) {
            return res.status(404).json({
                msg: "Content not found or unauthorized"
            });
        }

        res.status(200).json({
            msg : "Content deleted",
            deletedContent : {
                id: deletedContent._id,
                title: deletedContent.title
            }
        })
    }
    catch(e){
        res.status(500).json({
            msg: "Internal Server Error"
        });
    }
})

app.post("/api/v1/brain/share",userMiddleware, async(req, res) => {
    try{
        const {share} = req.body;
        const existingLink = await LinkModel.findOne({
            userId : req.userId
        })
        if(existingLink){
            return res.json({
                msg : existingLink.hash
            })
        }

        if(share){
            const hash = random(10)
            await LinkModel.create({
                userId : req.userId,
                hash : hash
            })

            return res.json({
                hash : hash
            })
        }

        await LinkModel.deleteOne({
            userId:req.userId    
        })  

        res.json({
            msg : "Updated Sharable Link"
        })
    }

    catch(e){
        res.status(500).json({
            msg : "Internal Servor Error"
        })
    }
})

app.get("/api/v1/brain/:hash",userMiddleware, async(req, res) => {
    try{
        const {hash} = req.params
        const link = await LinkModel.findOne({
            hash
        })
        if(!link){
            return res.status(404).json({
                msg : "Incorrect Input"
            })
        }

        const content = await ContentModel.find({
            userId : link.userId
        })
        
        const user = await UserModel.findById(link.userId);

        if(!user){
            return res.status(404).json({
                msg: "User not found"
            });
        }

        res.status(200).json({
            username : user.username,
            content : content
        })
        
    }
    
    catch(e){
        res.status(500).json({
            msg : "Internal Server Error"
        })
    }
})

app.listen(3000);

