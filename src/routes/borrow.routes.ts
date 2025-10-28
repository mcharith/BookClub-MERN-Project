import express from "express";
import {borrowedBooks,getBorrowedBooks,recordBorrowedBooks,returnBorrowedBook} from "../controller/borrow.controller";
import {isAuthenticated, isAuthorized} from "../middlewares/authenticateToken";

const BorrowRouter = express.Router();

BorrowRouter.post("/record-borrow-book/:id",isAuthenticated,isAuthorized("Admin"),recordBorrowedBooks)
BorrowRouter.get("/borrowed-books-by-user",isAuthenticated,isAuthorized("Admin"),getBorrowedBooks)
BorrowRouter.get("/my-borrowed-books",isAuthenticated,isAuthorized("Admin"),borrowedBooks)
BorrowRouter.put("/return-borrowed-book/:bookId",isAuthenticated,isAuthorized("Admin"),returnBorrowedBook)

export default BorrowRouter;