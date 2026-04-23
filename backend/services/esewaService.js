const crypto = require('crypto');
const axios = require('axios');

// eSewa Sandbox Configuration (Official API v2)
const ESEWA_CONFIG = {
    merchantId: process.env.ESEWA_MERCHANT_ID || 'EPAYTEST',
    merchantSecret: process.env.ESEWA_MERCHANT_SECRET || '8gBm/:&EnhH.1/q',
    paymentUrl: 'https://rc-epay.esewa.com.np/api/epay/main/v2/form', // Sandbox
    verifyUrl: 'https://rc-epay.esewa.com.np/api/epay/transaction/status/', // Sandbox
    // Production URLs:
    // paymentUrl: 'https://epay.esewa.com.np/api/epay/main/v2/form'
    // verifyUrl: 'https://epay.esewa.com.np/api/epay/transaction/status/'
};

/**
 * Generate eSewa payment signature (HMAC SHA256)
 */
const generateSignature = (message) => {
    const hash = crypto.createHmac('sha256', ESEWA_CONFIG.merchantSecret);
    hash.update(message);
    return hash.digest('base64');
};

/**
 * Initiate eSewa payment (API v2)
 * @param {number} amount - Amount in NPR
 * @param {string} transactionUuid - Unique transaction ID
 * @param {string} productCode - Product identifier (EPAYTEST for sandbox)
 */
const initiatePayment = (amount, transactionUuid, productCode = 'EPAYTEST') => {
    try {
        const totalAmount = amount.toFixed(2);

        // Generate signature for security
        const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
        const signature = generateSignature(message);

        const paymentData = {
            amount: totalAmount,
            tax_amount: '0',
            total_amount: totalAmount,
            transaction_uuid: transactionUuid,
            product_code: productCode,
            product_service_charge: '0',
            product_delivery_charge: '0',
            success_url: `${process.env.FRONTEND_URL}/payment/esewa/success`,
            failure_url: `${process.env.FRONTEND_URL}/payment/esewa/failure`,
            signed_field_names: 'total_amount,transaction_uuid,product_code',
            signature: signature
        };

        return {
            success: true,
            paymentUrl: ESEWA_CONFIG.paymentUrl,
            formData: paymentData
        };
    } catch (error) {
        console.error('eSewa initiate payment error:', error.message);
        return {
            success: false,
            error: 'Failed to initiate eSewa payment'
        };
    }
};

/**
 * Verify eSewa payment (API v2)
 * @param {string} data - Encoded data from eSewa callback
 */
const verifyPayment = async (data) => {
    try {
        // Decode the base64 data
        const decodedData = Buffer.from(data, 'base64').toString('utf-8');
        const params = JSON.parse(decodedData);

        const response = await axios.get(ESEWA_CONFIG.verifyUrl, {
            params: {
                product_code: params.product_code || 'EPAYTEST',
                total_amount: params.total_amount,
                transaction_uuid: params.transaction_uuid
            }
        });

        const paymentData = response.data;

        return {
            success: paymentData.status === 'COMPLETE',
            status: paymentData.status,
            transactionId: paymentData.ref_id,
            amount: paymentData.total_amount,
            transactionUuid: params.transaction_uuid
        };
    } catch (error) {
        console.error('eSewa verify payment error:', error.response?.data || error.message);
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to verify eSewa payment'
        };
    }
};

module.exports = {
    initiatePayment,
    verifyPayment,
    ESEWA_CONFIG
};
