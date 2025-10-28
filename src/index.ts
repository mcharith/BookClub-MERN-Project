import express, {Request,Response} from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import {v2 as cloudinary} from "cloudinary";
import fileUpload from "express-fileupload";
import {connectDB} from "./db/mongo";
import {errorHandler} from "./middlewares/errorHandler";
import rootRoutes from "./routes/root.routes";
import {notifyReaders} from "./services/notify.readers";


dotenv.config();
const app = express();

const PORT = process.env.PORT

const corsOptions = {
    origin: process.env.FRONTEND_URL,
    method: ["GET", "POST","PUT", "DELETE"],
    credentials: true,
    // allowedHeaders: ["Content-Type", "Authorization"],
}

app.use(cors(corsOptions))

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(fileUpload({
    useTempFiles: true,
    tempFileDir: '/tmp/',
}));

app.get("/", (req: Request, res: Response) => {
    res.send("LMS Server is running!");
});

app.use("/api/v1",rootRoutes)
app.use(errorHandler)

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLIENT_NAME,
    api_key: process.env.CLOUDINARY_CLIENT_API,
    api_secret: process.env.CLOUDINARY_CLIENT_SECRET,
})

notifyReaders();

connectDB().then(()=>{
    app.listen(PORT, () => {
        console.log("Server is running on http://localhost:" + PORT);
    })
})