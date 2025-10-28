import {Request,Response,NextFunction} from "express";
import {UserModel} from "../models/User";
import {ApiError} from "../errors/ApiError";
import bcrypt from "bcrypt";
import crypto from "crypto";
import {sendVerificationCode} from "../utils/sendVerificationCode";
import {sendToken} from "../utils/sendToken";
import {sendEmail} from "../utils/sendEmail";
import {generateForgotPasswordEmailTemplate} from "../utils/emailTemplate";
import {catchAsyncError} from "../middlewares/catchAsyncError";

export const signUp =async (req: Request, res: Response,next:NextFunction) => {
    try {
        const {name, email, password} = req.body;
        if (!name || !email || !password) {
            return next(new ApiError(400,"Please enter all required fields"));
        }
        const isRegistered = await UserModel.findOne({ email, accountVerified: false });
        if (isRegistered) {
            return next(new ApiError(400, "User already exists"));
        }
        const registerAttemptsByUser = await UserModel.find({
            email,
            accountVerified:true,
        });
        if (registerAttemptsByUser.length >= 5) {
            return next(new ApiError(400,"You have exceeds the number of registration attempts.please contact support."));
        }
        if (password.length < 6 || password.length > 10) {
            return next(new ApiError(400,"Password must be at least 6 characters long."));
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await UserModel.create({
            name,
            email,
            password: hashedPassword,
        })
        const verificationCode = await user.generateVerificationCode();
        await user.save();
        sendVerificationCode(verificationCode,email,res);
    }catch(err){
        next(err)
    }
}

export const verifyOtp = async (req: Request, res: Response, next:NextFunction) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        return next(new ApiError(400, "Email or OTP missing."));
    }

    try {
        const userAllEntries = await UserModel.find({
            email,
            accountVerified: false,
        }).sort({ createdAt: -1 });

        if (!userAllEntries || userAllEntries.length === 0) {
            return next(new ApiError(404, "User not found."));
        }

        let user = userAllEntries[0];

        if (userAllEntries.length > 1) {
            await UserModel.deleteMany({
                _id: { $ne: user._id },
                email,
                accountVerified: false,
            });
        }

        const numericOtp = Number(otp?.toString().trim());

        if (!user.verificationCode || user.verificationCode !== numericOtp) {
            console.log("Stored code:", user.verificationCode, "Entered OTP:", numericOtp);
            return next(new ApiError(400, "Verification Code is invalid."));
        }

        const isExpired = Date.now() > new Date(user.verificationCodeExpire).getTime();

        if (isExpired) {
            return next(new ApiError(403, "OTP expired."));
        }

        user.accountVerified = true;
        // @ts-ignore
        user.verificationCode = null;
        // @ts-ignore
        user.verificationCodeExpire = null;

        await user.save({ validateModifiedOnly: true });

        // @ts-ignore
        await sendToken(user, 200, "Account Verified.", res);
    } catch (err) {
        console.error("Error verifying OTP:", err);
        return next(new ApiError(500, "Internal Server Error."));
    }
}

export const login = async (req: Request, res: Response, next:NextFunction) => {
    const {email, password } = req.body;
    if (!email || !password) {
        return next(new ApiError(400, "Please enter all required fields."));
    }
    const user = await UserModel.findOne({email, accountVerified:true}).select("+password")
    if (!user) {
        return next(new ApiError(400, "Invalid email or password."));
    }
    const isPasswordMatched = await bcrypt.compare(password,user.password);
    if (!isPasswordMatched) {
        return next(new ApiError(400, "Invalid password."));
    }
    // @ts-ignore
    sendToken(user, 200, "User logging successfully.", res);
}

export const logout = async (req: Request, res: Response, next:NextFunction) => {
    res.status(200).cookie("token", "",{
        expires: new Date(Date.now()),
        httpOnly: true,
    })
    .json({
        success:true,
        message:"Logout successfully.",
    })
}

export const getUser = async (req: Request, res: Response, next:NextFunction) => {
    // @ts-ignore
    const user = req.user;
    res.status(200).json({
        success:true,
        user,
    })
}

export const forgotPassword = catchAsyncError(async (req: Request, res: Response, next:NextFunction) => {
    if (!req.body.email){
        return next(new ApiError(400, "Please Email required."));
    }
    const user = await UserModel.findOne({
        email: req.body.email,
        accountVerified:true,
    });
    if (!user) {
        return next(new ApiError(400, "Invalid Email."));
    }
    const resetToken = user.getResetPasswordToken();

    await user.save({validateBeforeSave: false})

    const resetPasswordUrl = `${process.env.FRONTEND_URL}/password/reset/${resetToken}`;

    const message = generateForgotPasswordEmailTemplate(resetPasswordUrl);

    try {
        await sendEmail({
            email: user.email,
            subject: "Book Library Management System Password Recovery",
            message,
        });
        res.status(200).json({
            success:true,
            message:`Email sent ${user.email} successfully.`
        })
    }catch(err){
        user.resetPasswordToken = undefined as unknown as string;
        user.resetPasswordExpire = undefined as unknown as Date;
        await user.save({validateBeforeSave: false})
        return next(new ApiError(500, "Internal Server Error."));
    }
})

export const resetPassword = catchAsyncError(async (req: Request, res: Response, next:NextFunction) => {
    const {token} = req.params;
    const resetPasswordToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    const user = await UserModel.findOne({
        resetPasswordToken,
        resetPasswordExpire: { $gt: Date.now() },
    });

    // console.log("Password:", req.body.password);
    // console.log("Confirm Password:", req.body.confirmPassword);

    if (!user) {
        return next(new ApiError(400, " Reset password token is invalid or has been expired."));
    }

    if (req.body.password !== req.body.confirmPassword) {
        return next(new ApiError(400,"Password and confirm password do not match."));
    }


    if (req.body.password.length < 6 ||
        req.body.password.length > 10 ||
        req.body.confirmPassword.length < 6 ||
        req.body.confirmPassword.length > 10
    ){
        return next(new ApiError(400,"Password must be between 6 and 8 characters."));
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    // @ts-ignore
    sendToken(user, 200, "Password reset successfully.", res);
})

export const updatePassword = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    const { currentPassword, newPassword, confirmNewPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmNewPassword) {
        return next(new ApiError(400, "Please enter all required fields."));
    }

    if (
        newPassword.length < 6 ||
        newPassword.length > 10 ||
        confirmNewPassword.length < 6 ||
        confirmNewPassword.length > 10
    ) {
        return next(new ApiError(400, "Password must be between 6 and 10 characters."));
    }

    if (newPassword !== confirmNewPassword) {
        return next(new ApiError(400, "New password and confirm new password do not match."));
    }

    // @ts-ignore
    const user = await UserModel.findById(req.user._id).select("+password");

    if (!user) {
        return next(new ApiError(404, "User not found."));
    }

    const isPasswordMatched = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordMatched) {
        return next(new ApiError(400, "Current password is incorrect."));
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({
        success: true,
        message: "Password updated successfully.",
    });
});
