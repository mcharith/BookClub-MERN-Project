import express from "express";
import {
    forgotPassword,
    getUser,
    login,
    logout,
    resetPassword,
    signUp,
    updatePassword,
    verifyOtp
} from "../controller/auth.controller";
import {isAuthenticated} from "../middlewares/authenticateToken";

const router = express.Router();

router.post("/signUp",signUp);
router.post("/verify-otp",verifyOtp);
router.post("/login",login)
router.get("/logout",isAuthenticated,logout)
router.get("/me",isAuthenticated, getUser)
router.post("/password/forgot",forgotPassword)
router.put("/password/reset/:token", resetPassword);
router.put("/password/update-password",isAuthenticated,updatePassword);

export default router;