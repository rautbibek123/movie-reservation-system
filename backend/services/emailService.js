const nodemailer = require('nodemailer');

// Create reusable transporter object using the default SMTP transport
let transporter;

const createTransporter = async () => {
    if (transporter) return transporter;

    transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: false, // false for 587 (STARTTLS)
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD,
        },
        tls: {
            rejectUnauthorized: false,
            minVersion: 'TLSv1.2'
        }
    });

    console.log(`📧 Email Service Initialized: ${process.env.EMAIL_HOST}`);
    return transporter;
};

const sendEmail = async (to, subject, html) => {
    try {
        const transporter = await createTransporter();

        // send mail with defined transport object
        const info = await transporter.sendMail({
            from: process.env.EMAIL_FROM || '"CineBook 🎬" <noreply@cinebook.com>', // sender address
            to, // list of receivers
            subject, // Subject line
            html, // html body
        });

        console.log("📧 Message sent: %s", info.messageId);
        // Preview only available when sending through an Ethereal account
        console.log("📧 Preview URL: %s", nodemailer.getTestMessageUrl(info));
        return info;
    } catch (error) {
        console.error("❌ Email send error:", error);
        return null;
    }
};

const sendOTP = async (to, name, otp) => {
    const subject = 'Verify Your Email - CineBook';
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <h1 style="color: #d32f2f; text-align: center;">🎬 CineBook</h1>
            <h2 style="color: #333;">Email Verification</h2>
            <p>Hi ${name},</p>
            <p>Thank you for registering with CineBook! Please use the following OTP to verify your email address:</p>
            
            <div style="background-color: #f9f9f9; padding: 20px; border-radius: 5px; margin: 20px 0; text-align: center;">
                <h1 style="color: #d32f2f; font-size: 36px; letter-spacing: 8px; margin: 0;">${otp}</h1>
            </div>

            <p style="color: #666;">This OTP will expire in <strong>3 minutes</strong>.</p>
            <p style="color: #666;">If you didn't request this, please ignore this email.</p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            
            <p style="font-size: 12px; color: #666; text-align: center;">
                CineBook - Your Ultimate Movie Booking Experience
            </p>
        </div>
    `;

    return sendEmail(to, subject, html);
};

const sendBookingConfirmation = async (booking, user) => {
    const subject = `Booking Confirmed! - ${booking.movie.title}`;
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <h1 style="color: #d32f2f; text-align: center;">🎬 Booking Confirmed!</h1>
            <p>Hi ${user.name},</p>
            <p>Your tickets for <strong>${booking.movie.title}</strong> are confirmed.</p>
            
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Booking ID:</strong> ${booking.bookingId}</p>
                <p><strong>Theater:</strong> ${booking.theater.name}</p>
                <p><strong>Date:</strong> ${new Date(booking.showtime.date).toLocaleDateString()}</p>
                <p><strong>Time:</strong> ${booking.showtime.startTime}</p>
                <p><strong>Seats:</strong> ${booking.seatDetails.map(s => `${s.row}${s.number}`).join(', ')}</p>
            </div>

            <p style="text-align: center;">
                <img src="${booking.qrCode}" alt="QR Code" style="width: 200px; height: 200px;" />
            </p>
            
            <p>Please show this QR code at the theater entrance.</p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            
            <p style="font-size: 12px; color: #666; text-align: center;">
                Thank you for choosing CineBook!<br>
                <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/my-bookings">View your bookings</a>
            </p>
        </div>
    `;

    return sendEmail(user.email, subject, html);
};

const sendCancellationEmail = async (booking, user, refundAmount) => {
    const subject = `Booking Cancelled - ${booking.movie.title}`;
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <h1 style="color: #d32f2f; text-align: center;">❌ Booking Cancelled</h1>
            <p>Hi ${user.name},</p>
            <p>Your booking for <strong>${booking.movie.title}</strong> has been cancelled as requested.</p>
            
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Booking ID:</strong> ${booking.bookingId}</p>
                <p><strong>Refund Amount:</strong> ₹${refundAmount}</p>
                <p><strong>Refund Status:</strong> Processed</p>
            </div>
            
            <p>The refund amount should reflect in your account within 5-7 business days.</p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            
            <p style="font-size: 12px; color: #666; text-align: center;">
                We hope to see you again soon!<br>
                CineBook Team
            </p>
        </div>
    `;

    return sendEmail(user.email, subject, html);
};

const sendFeedbackEmail = async (feedback) => {
    const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
    const subject = `New Feedback: ${feedback.subject}`;
    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <h1 style="color: #d32f2f; text-align: center;">🎬 CineBook Feedback</h1>
            <h2 style="color: #333;">New User Feedback</h2>
            
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <p><strong>From:</strong> ${feedback.user.name}</p>
                <p><strong>Email:</strong> ${feedback.user.email}</p>
                <p><strong>Subject:</strong> ${feedback.subject}</p>
                <p><strong>Date:</strong> ${new Date(feedback.createdAt).toLocaleString()}</p>
            </div>

            <div style="background-color: #fff; padding: 15px; border-left: 4px solid #d32f2f; margin: 20px 0;">
                <h3 style="margin-top: 0;">Message:</h3>
                <p style="white-space: pre-wrap;">${feedback.message}</p>
            </div>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            
            <p style="font-size: 12px; color: #666; text-align: center;">
                CineBook Admin Panel<br>
                <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/admin/feedback">View All Feedback</a>
            </p>
        </div>
    `;

    return sendEmail(adminEmail, subject, html);
};

module.exports = {
    sendBookingConfirmation,
    sendCancellationEmail,
    sendOTP,
    sendFeedbackEmail
};
