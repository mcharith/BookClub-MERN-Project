import jwt from "jsonwebtoken";
import { Response } from "express";

interface User {
    _id: string;
    name?: string;
    email: string;
}

export const sendToken = async (
    user: User,
    statusCode: number,
    message: string,
    res: Response
): Promise<void> => {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error("JWT_SECRET is not defined in environment variables.");
    }

    // @ts-ignore
    const token = jwt.sign({ id: user._id }, jwtSecret, {
        expiresIn: process.env.JWT_EXPIRE || "3d",
    });

    res
        .status(statusCode)
        .cookie("token", token, {
            expires: new Date(
                Date.now() + Number(process.env.COOKIE_EXPIRES) * 24 * 60 * 60 * 1000
            ),
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
        })
        .json({
            success: true,
            user,
            message,
            token,
        });
};