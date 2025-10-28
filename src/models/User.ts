import mongoose, { Document, Schema } from "mongoose";
import jwt from "jsonwebtoken";
import crypto from "crypto";

type Avatar = {
    public_id: string;
    url: string;
};

export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    role: "Admin" | "User"
    accountVerified: boolean;
    avatar: Avatar;
    verificationCode: number;
    verificationCodeExpire: Date;
    resetPasswordToken?: string | null;
    resetPasswordExpire?: Date | null;

    generateVerificationCode(): number;
    generateToken(): string;
    getResetPasswordToken(): string;

}

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: [true, "Please enter your name."],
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
        password: {
            type: String,
            required: [true, "Please enter your password."],
            trim: true,
            minlength: [6, "Password must be at least 6 characters."],
            select: false,
        },
        role: {
            type: String,
            enum: ["Admin", "User"],
            default: "Admin",
        },
        accountVerified: {
            type: Boolean,
            default: false,
        },
        avatar: {
            public_id: String,
            url: String,
        },
        verificationCode: Number,
        verificationCodeExpire: Date,
        resetPasswordToken: {
            type: String,
            default: null,
        },
        resetPasswordExpire: {
            type: Date,
            default: null,
        }
    },
    {
        timestamps: true,
    }
);

userSchema.methods.generateVerificationCode = function () {
    const generateRandomFiveDigitNumber = () => {
        const firstDigit = Math.floor(Math.random() * 9) + 1;
        const remainingDigits = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
        return parseInt(firstDigit.toString() + remainingDigits);
    };

    const verificationCode = generateRandomFiveDigitNumber();
    this.verificationCode = verificationCode;
    this.verificationCodeExpire = new Date(Date.now() + 15 * 60 * 1000);
    return verificationCode;
};

userSchema.methods.generateToken = function () {
    return jwt.sign(
        {id:this._id},
        process.env.JWT_SECRET!,
        {expiresIn: "3d"},
    )
}

userSchema.methods.getResetPasswordToken = function (){
    const resetToken = crypto.randomBytes(20).toString("hex");

    this.resetPasswordToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    this.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

    return resetToken;
}

export const UserModel = mongoose.model<IUser>("User", userSchema);