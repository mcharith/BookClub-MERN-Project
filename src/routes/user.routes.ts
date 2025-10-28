import express from "express";
import {isAuthenticated, isAuthorized} from "../middlewares/authenticateToken";
import {getAllUser, registerNewAdmin} from "../controller/user.controller";

const UserRouter  = express.Router();

UserRouter.get("/all",isAuthenticated,isAuthorized("Admin"),getAllUser)
UserRouter.post("/add/new-admin",isAuthenticated,isAuthorized("Admin"),registerNewAdmin)

export default UserRouter;