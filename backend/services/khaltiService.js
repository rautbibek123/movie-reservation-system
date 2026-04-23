const axios = require('axios');

// Khalti Sandbox Configuration (Official API v2)
const KHALTI_CONFIG = {
    publicKey: process.env.KHALTI_PUBLIC_KEY || 'test_public_key_dc74e0fd57cb46cd93832aee0a507256',
    secretKey: process.env.KHALTI_SECRET_KEY || 'test_secret_key_f59e8b7d18b4499ca40f68195a846e9b',
    baseUrl: 'https://a.khalti.com/api/v2' // Production: https://khalti.com/api/v2
};

/**
 * Initiate Khalti payment (API v2 - ePayment)
 * @param {number} amount - Amount in paisa (1 NPR = 100 paisa)
 * @param {string} purchaseOrderId - Unique booking ID
 * @param {object} customerInfo - Customer details
 */
const initiatePayment = async (amount, purchaseOrderId, customerInfo) => {
    try {
        const payload = {
            return_url: `${process.env.FRONTEND_URL}/payment/khalti/verify`,
            website_url: process.env.FRONTEND_URL || 'http://localhost:5173',
            amount: amount, // Amount in paisa (NPR 100 = 10000 paisa)
            purchase_order_id: purchaseOrderId,
            purchase_order_name: `CineBook - ${purchaseOrderId}`,
            customer_info: {
                name: customerInfo.name,
                email: customerInfo.email,
                phone: customerInfo.phone || '9800000000'
            }
        };

        const response = await axios.post(
            `${KHALTI_CONFIG.baseUrl}/epayment/initiate/`,
            payload,
            {
                headers: {
                    'Authorization': `Key ${KHALTI_CONFIG.secretKey}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return {
            success: true,
            pidx: response.data.pidx,
            payment_url: response.data.payment_url,
            expires_at: response.data.expires_at,
            expires_in: response.data.expires_in
        };
    } catch (error) {
        console.error('Khalti initiate payment error:', error.response?.data || error.message);
        return {
            success: false,
            error: error.response?.data?.detail || 'Failed to initiate Khalti payment'
        };
    }
};

/**
 * Verify Khalti payment (API v2 - Lookup)
 * @param {string} pidx - Payment index from Khalti
 */
const verifyPayment = async (pidx) => {
    try {
        const response = await axios.post(
            `${KHALTI_CONFIG.baseUrl}/epayment/lookup/`,
            { pidx },
            {
                headers: {
                    'Authorization': `Key ${KHALTI_CONFIG.secretKey}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const paymentData = response.data;

        return {
            success: paymentData.status === 'Completed',
            status: paymentData.status,
            transactionId: paymentData.transaction_id,
            amount: paymentData.total_amount,
            fee: paymentData.fee,
            refunded: paymentData.refunded
        };
    } catch (error) {
        console.error('Khalti verify payment error:', error.response?.data || error.message);
        return {
            success: false,
            error: error.response?.data?.detail || 'Failed to verify Khalti payment'
        };
    }
};

module.exports = {
    initiatePayment,
    verifyPayment,
    KHALTI_CONFIG
};
