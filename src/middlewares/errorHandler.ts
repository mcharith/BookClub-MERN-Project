import {Request,Response,NextFunction} from "express";
import mongoose from "mongoose";
import {ApiError} from "../errors/ApiError";

export const errorHandler = (error:any,req:Request, res:Response, next:NextFunction) => {
    if (error instanceof mongoose.Error){
        res.status(400).json({message:error.message})
        return
    }
    if (error instanceof ApiError){
        res.status(error.status).json({message:error.message})
    }
    res.status(500).json({message:"Internal Server Error"})
}