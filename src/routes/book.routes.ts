import express from "express";
import {addBook,deleteBook,getAllBooks} from "../controller/book.controller";
import {isAuthenticated} from "../middlewares/authenticateToken";
import {isAuthorized} from "../middlewares/authenticateToken";

const bookRouter = express.Router();

bookRouter.post("/add",isAuthenticated,isAuthorized("Admin"),addBook);
bookRouter.get("/all",isAuthenticated,isAuthorized("Admin"),getAllBooks);
bookRouter.delete("/delete/:id",isAuthenticated,isAuthorized("Admin"),deleteBook);

export default bookRouter;