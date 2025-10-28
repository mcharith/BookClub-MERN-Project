import { Response, Request, NextFunction } from "express";
import { catchAsyncError } from "./catchAsyncError";
import { ApiError } from "../errors/ApiError";
import jwt from "jsonwebtoken";
import { UserModel } from "../models/User";

export const isAuthenticated = catchAsyncError(
    async (req: Request, res: Response, next: NextFunction) => {
        const { token } = req.cookies;

        if (!token) {
            return next(new ApiError(400, "User is not authenticated."));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };

        const user = await UserModel.findById(decoded.id);

        if (!user) {
            return next(new ApiError(404, "User not found."));
        }

        // @ts-ignore
        req.user = user;
        next();
    }
);

export const isAuthorized = (...roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        // @ts-ignore
        if (!req.user || !roles.includes(req.user.role)) {
            return next(
                new ApiError(
                    403,
                    `User with role is not allowed to access this resource.`
                )
            );
        }
        next();
    };
};

// export const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
//     try {
//         const authHeader = req.headers["authorization"];
//         console.log("Authorization Header:", authHeader);
//
//         const token = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;
//
//         if (!token) {
//             throw new ApiError(403, "Access Token not found.");
//         }
//
//         jwt.verify(token, process.env.JWT_SECRET!, (err, decoded) => {
//             if (err) {
//                 if (err instanceof TokenExpiredError) {
//                     throw new ApiError(403, "Access Token expired.");
//                 } else if (err instanceof JsonWebTokenError) {
//                     throw new ApiError(403, "Invalid Access Token!");
//                 } else {
//                     throw new ApiError(500, "Error verifying Access Token!");
//                 }
//             }
//
//             if (!decoded || typeof decoded === "string") {
//                 throw new ApiError(500, "Access Token payload error!");
//             }
//
//             next();
//         });
//
//     } catch (err) {
//         next(err);
//     }
// };