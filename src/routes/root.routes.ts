import express from "express";
import authRoutes from "./auth.routes";
import bookRoutes from "./book.routes";
import borrowRoutes from "./borrow.routes";
import userRoutes from "./user.routes";
import readerRoutes from "./reader.routes";

const rootRouter = express.Router();

rootRouter.use("/auth", authRoutes);
rootRouter.use("/books", bookRoutes);
rootRouter.use("/borrow", borrowRoutes);
rootRouter.use("/user", userRoutes);
rootRouter.use("/reader", readerRoutes);

export default rootRouter;