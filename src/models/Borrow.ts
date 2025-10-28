import mongoose, { Document, Schema } from "mongoose";

export interface IBorrow extends Document {
    user: {
        id: mongoose.Types.ObjectId;
        name: string;
        email: string;
    };
    price: number;
    book: mongoose.Types.ObjectId;
    borrowDate: Date;
    dueDate: Date;
    returnDate: Date;
    fine: number;
    notified: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

const borrowSchema = new Schema<IBorrow>(
    {
        user: {
            id: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Reader",
                required: true,
            },
            name: {
                type: String,
                required: true,
            },
            email: {
                type: String,
                required: true,
            },
        },
        price: {
            type: Number,
            required: true,
        },
        book: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Book",
            required: true,
        },
        borrowDate: {
            type: Date,
            required: true,
        },
        dueDate: {
            type: Date,
            required: true,
        },
        returnDate: {
            type: Date,
        },
        fine: {
            type: Number,
            default: 0,
        },
        notified: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

export const BorrowModel = mongoose.model<IBorrow>("Borrow", borrowSchema);