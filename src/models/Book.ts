import mongoose from "mongoose";

type Book = {
    title: string;
    author: string;
    description: string;
    price: number;
    quantity: number;
    availability: boolean;
}

const bookSchema = new mongoose.Schema<Book>({
    title:{
        type: String,
        required: true,
        trim: true,
    },
    author:{
        type: String,
        required: true,
        trim: true,
    },
    description:{
        type: String,
        required: true,
    },
    price:{
        type: Number,
        required: true,
    },
    quantity:{
        type: Number,
        required: true,
    },
    availability:{
        type: Boolean,
    }
},
    {
        timestamps: true
    });

export const BookModel = mongoose.model("Book",bookSchema);