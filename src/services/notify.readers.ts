import cron from "node-cron";
import { BorrowModel } from "../models/Borrow";
import { sendEmail } from "../utils/sendEmail";

export const notifyReaders = () => {
    cron.schedule("*/30 * * * *", async () => {
        console.log("Running notifyReaders cron job at", new Date().toISOString());

        try {
            const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

            const borrowers = await BorrowModel.find({
                dueDate: { $lt: oneDayAgo },
                returnDate: null,
                notified: false,
            });

            for (const borrow of borrowers) {
                const user = borrow.user;

                if (user?.email && user?.name) {
                    await sendEmail({
                        email: user.email,
                        subject: "Book Return Reminder",
                        message: `Hello ${user.name},\n\nThis is a reminder that the book you borrowed is overdue. Please return it as soon as possible.\n\nThank you.`,
                    });

                    borrow.notified = true;
                    await borrow.save();
                }
            }
        } catch (error) {
            console.error("Error in notifyReaders cron job:", error);
        }
    });
};