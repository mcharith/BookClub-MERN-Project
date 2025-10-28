import express,{Response,Request,NextFunction} from "express";
import {catchAsyncError} from "../middlewares/catchAsyncError";
import {BookModel} from "../models/Book";
import {ApiError} from "../errors/ApiError";

export const addBook = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { title, author, description, price, quantity } = req.body;

        if (!title || !author || !description || !price || !quantity) {
            return next(new ApiError(400, "Please fill all the required fields!"));
        }

        const book =new BookModel({ title, author, description, price, quantity });
        await book.save();

        res.status(201).json({
            status: "success",
            message: "Book added successfully",
            book
        });
    } catch (err: any) {
        next(err);
    }
});

export const getAllBooks = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const books = await BookModel.find();
        res.status(200).json({
            status: "success",
            books,
        })
    }catch(err: any) {
        next(err)
    }
})

export const deleteBook = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const book = await BookModel.findById(id);
    if (!book) {
        return next(new ApiError(404, "Book not found!"));
    }
    await book.deleteOne();
    res.status(200).json({
        status: "success",
        message: "Book deleted successfully",
    });
});
