import express,{Request,Response,NextFunction} from "express";
import {catchAsyncError} from "../middlewares/catchAsyncError";
import {ReaderModel} from "../models/Reader";
import {ApiError} from "../errors/ApiError";

export const addReader = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    const { name, email,address, phoneNumber, age,} = req.body;

    if (!name || !email || !address || !phoneNumber || !age) {
        return next(new ApiError(400, "Please fill all required fields."));
    }

    const existingReader = await ReaderModel.findOne({ email });
    if (existingReader) {
        return next(new ApiError(400, "Reader with this email already exists."));
    }

    const reader = new ReaderModel({
        name,
        email,
        address,
        phoneNumber,
        age,
    });

    await reader.save();

    res.status(201).json({
        success: true,
        message: "New reader added successfully.",
        reader,
    });
});

export const editReader = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const { name, email, phoneNumber, age } = req.body;

    if (!name || !email || !phoneNumber || !age) {
        return next(new ApiError(400, "Please provide all required fields."));
    }

    const reader = await ReaderModel.findById(id);

    if (!reader) {
        return next(new ApiError(404, "Reader not found."));
    }

    const emailTaken = await ReaderModel.findOne({ email, _id: { $ne: id } });
    if (emailTaken) {
        return next(new ApiError(400, "Email already in use by another reader."));
    }

    reader.name = name;
    reader.email = email;
    reader.phoneNumber = phoneNumber;
    reader.age = age;

    await reader.save();

    res.status(200).json({
        success: true,
        message: "Reader updated successfully.",
        reader,
    });
});

export const deleteReader = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    const reader = await ReaderModel.findById(id);

    if (!reader) {
        return next(new ApiError(404, "Reader not found."));
    }

    await reader.deleteOne();

    res.status(200).json({
        success: true,
        message: "Reader deleted successfully.",
    });
});

export const getAllReaders = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const users = await ReaderModel.find();
        res.status(200).json({
            success: true,
            users,
        });
    } catch (error) {
        next(error);
    }
});