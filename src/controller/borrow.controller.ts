import { Response, Request, NextFunction } from "express";
import { catchAsyncError } from "../middlewares/catchAsyncError";
import { BorrowModel } from "../models/Borrow";
import {BookModel} from "../models/Book";
import {ApiError} from "../errors/ApiError";
import mongoose from "mongoose";
import {calculateFine} from "../utils/fineCalculate";
import {BorrowedBook, ReaderModel} from "../models/Reader";

export const recordBorrowedBooks = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const { email } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return next(new ApiError(400, "Invalid book ID."));
        }

        const book = await BookModel.findById(id);
        if (!book) {
            return next(new ApiError(404, "Book not found."));
        }

        const reader = await ReaderModel.findOne({ email });
        if (!reader) {
            return next(new ApiError(404, "User not found."));
        }

        if (book.quantity === 0) {
            return next(new ApiError(400, "Book not available."));
        }

        const isAlreadyBorrowed = reader.borrowedBooks?.some(
            (b: any) => b.bookId.toString() === id && b.returned === false
        );

        if (isAlreadyBorrowed) {
            return next(new ApiError(400, "Book already borrowed and not yet returned."));
        }

        book.quantity -= 1;
        book.availability = book.quantity > 0;
        await book.save();

        reader.borrowedBooks.push({
            bookId: book._id,
            bookTitle: book.title,
            borrowedDate: new Date(),
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            returned: false,
        });
        await reader.save();

        await BorrowModel.create({
            user: {
                id: reader._id,
                name: reader.name,
                email: reader.email,
            },
            book: book._id,
            price: book.price,
            title: book.title,
            borrowDate: new Date(),
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            returnDate: null,
            fine: 0,
        });

        res.status(200).json({
            success: true,
            message: "Borrowed book recorded successfully.",
        });
    } catch (error) {
        next(error);
    }
});

export const returnBorrowedBook = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { bookId } = req.params;
        const { email } = req.body;

        if (!mongoose.Types.ObjectId.isValid(bookId)) {
            return next(new ApiError(400, "Invalid book ID."));
        }

        const book = await BookModel.findById(bookId);
        if (!book) {
            return next(new ApiError(404, "Book not found."));
        }

        const reader = await ReaderModel.findOne({ email });
        if (!reader) {
            return next(new ApiError(404, "User not found."));
        }

        const borrowedBook = reader.borrowedBooks.find((b: BorrowedBook) => {
            return b.bookId.toString() === bookId && b.returned === false;
        });

        if (!borrowedBook) {
            return next(new ApiError(404, "You have not borrowed this book."));
        }

        borrowedBook.returned = true;
        await reader.save();

        book.quantity += 1;
        book.availability = book.quantity > 0;
        await book.save();

        const borrow = await BorrowModel.findOne({
            book: book._id,
            "user.email": email,
            returnDate: null,
        });

        if (!borrow) {
            return next(new ApiError(404, "You have not borrowed this book."));
        }

        borrow.returnDate = new Date();
        const fine = calculateFine(borrow.dueDate);
        borrow.fine = fine;
        await borrow.save();

        res.status(200).json({
            success: true,
            message:
                fine !== 0
                    ? `The book has been returned successfully. The total charges, including a fine, are LKR ${fine + book.price}`
                    : `The book has been returned successfully. The total charge is LKR ${book.price}`,
        });
    } catch (error) {
        next(error);
    }
});

export const borrowedBooks = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    // @ts-ignore
    const {borrowedBooks} = req.user;
    res.status(200).json({
        success: true,
        borrowedBooks,
    })
});

export const getBorrowedBooks = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    const borrowedBooks = await BorrowModel.find();
    res.status(200).json({
        success: true,
        borrowedBooks,
    })
});
