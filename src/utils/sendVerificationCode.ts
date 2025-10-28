import { Response } from "express";
import {generateVerificationOtpEmailTemplate} from "./emailTemplate";
import {sendEmail} from "./sendEmail";

export async function sendVerificationCode(
    verificationCode: number,
    email: string,
    res: Response
): Promise<void> {
    try {
        const message: string = generateVerificationOtpEmailTemplate(verificationCode);

        await sendEmail({
            email,
            subject: "Verification Code (Book Club Library Management System)",
            message,
        });

        res.status(200).json({
            success: true,
            message: "Verification Code was sent successfully",
        });
    } catch (err) {
        console.error("Email send error:", err);
        res.status(500).json({
            success: false,
            message: "Verification code failed to send.",
        });
    }
}