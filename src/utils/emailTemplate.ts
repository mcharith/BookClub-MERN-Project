export function generateVerificationOtpEmailTemplate(otpCode: number): string {
    return `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
            <h2 style="color: #4A90E2;">Book Club Library Management System</h2>
            <p>Hello,</p>
            <p>Thank you for signing up! Please use the following verification code to complete your registration:</p>
            <div style="
                background-color: #f2f2f2;
                padding: 15px;
                border-radius: 5px;
                text-align: center;
                font-size: 24px;
                font-weight: bold;
                margin: 20px 0;
                letter-spacing: 4px;
                color: #000;
            ">
                ${otpCode}
            </div>
            <p>This code is valid for <strong>15 minutes</strong>.</p>
            <p>If you did not request this code, you can safely ignore this email.</p>
            <br>
            <p style="font-size: 14px; color: #888;">– The Book Club Team</p>
        </div>
    `;
}

export function generateForgotPasswordEmailTemplate(resetPasswordUrl: string): string {
    return `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
            <h2 style="color: #4A90E2;">Book Club Library Management System</h2>
            <p>Hello,</p>
            <p>Reset Your Password</p>
            <p>We received a request to reset your password. Click the button below to choose a new one:</p>
            
            <div style="margin: 20px 0; text-align: center;">
                <a href="${resetPasswordUrl}" target="_blank"
                   style="display: inline-block; padding: 12px 24px; font-size: 16px; background-color: #007bff;
                          color: #ffffff; text-decoration: none; border-radius: 5px;">
                    Reset Password
                </a>
            </div>

            <p style="font-size: 14px; color: #777;">
                If you didn’t request this, you can safely ignore this email.
            </p>
            <p style="font-size: 14px; color: #999;">Link: <a href="${resetPasswordUrl}">${resetPasswordUrl}</a></p>
            
            <div style="margin-top: 30px; font-size: 12px; color: #aaa; text-align: center;">
                &copy; ${new Date().getFullYear()} Book Club Team. All rights reserved.
            </div>

            <p style="font-size: 14px; color: #888;">– The Book Club Team</p>
        </div>
    `;
}