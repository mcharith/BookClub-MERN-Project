import express from 'express';
import {isAuthenticated, isAuthorized} from "../middlewares/authenticateToken";
import {addReader, deleteReader, editReader, getAllReaders} from "../controller/reader.controller";

const ReaderRouter = express.Router();

ReaderRouter.post("/add-new-reader",isAuthenticated,isAuthorized("Admin"),addReader);
ReaderRouter.put("/edit-reader/:id",isAuthenticated,isAuthorized("Admin"),editReader);
ReaderRouter.delete("/delete-reader/:id",isAuthenticated,isAuthorized("Admin"),deleteReader);
ReaderRouter.get("/get-all",isAuthenticated,isAuthorized("Admin"),getAllReaders);

export default ReaderRouter;