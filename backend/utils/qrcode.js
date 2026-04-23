const QRCode = require('qrcode');

/**
 * Generate QR code for booking
 * @param {Object} bookingData - Booking information
 * @returns {Promise<String>} Base64 encoded QR code
 */
const generateQRCode = async (bookingData) => {
    try {
        const qrData = JSON.stringify({
            bookingId: bookingData.bookingId,
            movie: bookingData.movieTitle,
            theater: bookingData.theaterName,
            date: bookingData.date,
            time: bookingData.time,
            seats: bookingData.seats
        });

        const qrCodeDataURL = await QRCode.toDataURL(qrData, {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            width: 300,
            margin: 2
        });

        return qrCodeDataURL;
    } catch (error) {
        console.error('QR Code generation error:', error);
        throw new Error('Failed to generate QR code');
    }
};

module.exports = { generateQRCode };
