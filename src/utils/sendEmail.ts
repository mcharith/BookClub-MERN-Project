import nodemailer from 'nodemailer';

interface SendEmailParams {
    email: string;
    subject: string;
    message: string;
}

export const sendEmail = async ({ email, subject, message }: SendEmailParams): Promise<void> => {
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        service: process.env.SMTP_SERVICE,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD,
        },
    });

    const mailOptions = {
        from: process.env.SMTP_EMAIL,
        to: email,
        subject: subject,
        html: message,
    };

    await transporter.sendMail(mailOptions);
};