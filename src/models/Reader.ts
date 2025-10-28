import mongoose, { Document, Schema } from "mongoose";

export type BorrowedBook = {
    bookId: mongoose.Types.ObjectId;
    returned: boolean;
    bookTitle: string;
    borrowedDate: Date;
    dueDate: Date;
};

export interface IReader extends Document {
    name: string;
    email: string;
    address: string;
    phoneNumber: number;
    age: number;
    borrowedBooks: BorrowedBook[];
}

const readerSchema = new Schema<IReader>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: [true, "Please enter your email."],
            trim: true,
            unique: true,
            match: [
                /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                "Please enter a valid email address",
            ],
        },
        phoneNumber: {
            type: Number,
            required: true,
            trim: true,
        },
        age: {
            type: Number,
            required: true,
            trim: true,
        },
        borrowedBooks: [
            {
                bookId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Book",
                },
                returned: {
                    type: Boolean,
                    default: false,
                },
                bookTitle: {
                    type: String,
                    required: true,
                },
                borrowedDate: {
                    type: Date,
                    default: Date.now,
                },
                dueDate: {
                    type: Date,
                    required: true,
                },
            },
        ],
    },
    {
        timestamps: true,
    }
);

export const ReaderModel = mongoose.model<IReader>("Reader", readerSchema);