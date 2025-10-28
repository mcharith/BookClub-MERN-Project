import express, { Request, Response, NextFunction } from 'express';
import { ApiError } from "../errors/ApiError";
import { catchAsyncError } from "../middlewares/catchAsyncError";
import { UserModel } from "../models/User";
import bcrypt from "bcrypt";
import { v2 as cloudinary } from "cloudinary";
import { UploadedFile } from "express-fileupload";

export const registerNewAdmin = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.files || Object.keys(req.files).length === 0) {
        return next(new ApiError(400, "Admin avatar is required."));
    }

    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return next(new ApiError(400, "Please fill all required fields."));
    }

    const isRegistered = await UserModel.findOne({ email, accountVerified: true });
    if (isRegistered) {
        return next(new ApiError(400, "User already registered."));
    }

    if (password.length < 6 || password.length > 10) {
        return next(new ApiError(400, "Password must be between 6 and 10 characters."));
    }

    const avatar = req.files.avatar as UploadedFile;
    const allowedFormats = ['image/jpg', 'image/png', 'image/jpeg'];
    if (!allowedFormats.includes(avatar.mimetype)) {
        return next(new ApiError(400, "File format not supported."));
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const cloudinaryResponse = await cloudinary.uploader.upload(avatar.tempFilePath, {
        folder: "LMS_ADMIN_AVATARS",
    });

    if (!cloudinaryResponse || !cloudinaryResponse.secure_url) {
        return next(new ApiError(500, "Failed to upload avatar image to Cloudinary."));
    }

    const admin = await UserModel.create({
        name,
        email,
        password: hashedPassword,
        role: "Admin",
        accountVerified: true,
        avatar: {
            public_id: cloudinaryResponse.public_id,
            url: cloudinaryResponse.secure_url,
        },
    });

    res.status(201).json({
        success: true,
        message: "Admin registered successfully.",
        admin,
    });
});

export const getAllUser = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const users = await UserModel.find();
        res.status(200).json({
            success: true,
            users,
        });
    } catch (error) {
        next(error);
    }
});

