import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import toast from 'react-hot-toast';
import { CreditCard, Wallet, CheckCircle } from 'lucide-react';
import BackButton from '../components/common/BackButton';

const PaymentGateway = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useSelector((state) => state.auth);
    const [selectedMethod, setSelectedMethod] = useState('mock');
    const [processing, setProcessing] = useState(false);
    const [bookingData, setBookingData] = useState(null);

    useEffect(() => {
        // Get booking data from location state
        if (location.state?.bookingData) {
            setBookingData(location.state.bookingData);
        } else {
            toast.error('No booking data found');
            navigate('/');
        }
    }, [location, navigate]);

    const handleKhaltiPayment = async () => {
        try {
            setProcessing(true);

            // Initiate Khalti payment
            const response = await api.post('/payments/khalti/initiate', {
                amount: bookingData.total,
                bookingId: bookingData.bookingId
            });

            if (response.data.success) {
                // Redirect to Khalti payment page
                window.location.href = response.data.payment_url;
            }
        } catch (error) {
            console.error('Khalti payment error:', error);
            toast.error(error.response?.data?.message || 'Failed to initiate Khalti payment');
            setProcessing(false);
        }
    };

    const handleEsewaPayment = async () => {
        try {
            setProcessing(true);

            // Initiate eSewa payment
            const response = await api.post('/payments/esewa/initiate', {
                amount: bookingData.total,
                bookingId: bookingData.bookingId
            });

            if (response.data.success) {
                // Create and submit form to eSewa
                const form = document.createElement('form');
                form.method = 'POST';
                form.action = response.data.paymentUrl;

                Object.keys(response.data.formData).forEach(key => {
                    const input = document.createElement('input');
                    input.type = 'hidden';
                    input.name = key;
                    input.value = response.data.formData[key];
                    form.appendChild(input);
                });

                document.body.appendChild(form);
                form.submit();
            }
        } catch (error) {
            console.error('eSewa payment error:', error);
            toast.error(error.response?.data?.message || 'Failed to initiate eSewa payment');
            setProcessing(false);
        }
    };

    const handleMockPayment = async () => {
        try {
            setProcessing(true);

            // Update booking payment method to mock
            await api.put(`/payments/mock/${bookingData.bookingId}`);

            toast.success('Mock payment successful!');
            navigate(`/payment-success/${bookingData.bookingId}`);
        } catch (error) {
            console.error('Mock payment error:', error);
            toast.error('Failed to process mock payment');
            setProcessing(false);
        }
    };

    const handlePayment = () => {
        if (!bookingData) {
            toast.error('No booking data available');
            return;
        }

        switch (selectedMethod) {
            case 'khalti':
                handleKhaltiPayment();
                break;
            case 'esewa':
                handleEsewaPayment();
                break;
            case 'mock':
                handleMockPayment();
                break;
            default:
                toast.error('Please select a payment method');
        }
    };

    if (!bookingData) {
        return (
            <div className="container mx-auto px-4 py-12">
                <p className="text-center text-gray-400">Loading...</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-12">
            <BackButton />

            <div className="max-w-2xl mx-auto">
                <h1 className="text-4xl font-bold gradient-text mb-8">Select Payment Method</h1>

                {/* Payment Summary */}
                <div className="card mb-8">
                    <h2 className="text-xl font-semibold mb-4">Payment Summary</h2>
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-gray-400">Booking ID:</span>
                            <span className="font-semibold">{bookingData.bookingId}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-400">Total Amount:</span>
                            <span className="text-2xl font-bold text-yellow-400">₹{bookingData.total}</span>
                        </div>
                    </div>
                </div>

                {/* Payment Methods */}
                <div className="space-y-4 mb-8">
                    {/* Khalti */}
                    <button
                        onClick={() => setSelectedMethod('khalti')}
                        className={`w-full p-6 rounded-lg border-2 transition-all ${selectedMethod === 'khalti'
                            ? 'border-purple-500 bg-purple-500/10'
                            : 'border-gray-700 hover:border-gray-600'
                            }`}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Wallet className="w-8 h-8 text-purple-500" />
                                <div className="text-left">
                                    <h3 className="text-lg font-semibold">Khalti</h3>
                                    <p className="text-sm text-gray-400">Digital Wallet (Nepal)</p>
                                </div>
                            </div>
                            {selectedMethod === 'khalti' && (
                                <CheckCircle className="w-6 h-6 text-purple-500" />
                            )}
                        </div>
                    </button>

                    {/* eSewa */}
                    <button
                        onClick={() => setSelectedMethod('esewa')}
                        className={`w-full p-6 rounded-lg border-2 transition-all ${selectedMethod === 'esewa'
                            ? 'border-green-500 bg-green-500/10'
                            : 'border-gray-700 hover:border-gray-600'
                            }`}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <CreditCard className="w-8 h-8 text-green-500" />
                                <div className="text-left">
                                    <h3 className="text-lg font-semibold">eSewa</h3>
                                    <p className="text-sm text-gray-400">Digital Payment (Nepal)</p>
                                </div>
                            </div>
                            {selectedMethod === 'esewa' && (
                                <CheckCircle className="w-6 h-6 text-green-500" />
                            )}
                        </div>
                    </button>

                    {/* Mock Payment (for testing) */}
                    <button
                        onClick={() => setSelectedMethod('mock')}
                        className={`w-full p-6 rounded-lg border-2 transition-all ${selectedMethod === 'mock'
                            ? 'border-yellow-500 bg-yellow-500/10'
                            : 'border-gray-700 hover:border-gray-600'
                            }`}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <CheckCircle className="w-8 h-8 text-yellow-500" />
                                <div className="text-left">
                                    <h3 className="text-lg font-semibold">Mock Payment</h3>
                                    <p className="text-sm text-gray-400">For testing purposes</p>
                                </div>
                            </div>
                            {selectedMethod === 'mock' && (
                                <CheckCircle className="w-6 h-6 text-yellow-500" />
                            )}
                        </div>
                    </button>
                </div>

                {/* Test Credentials Info */}
                {(selectedMethod === 'khalti' || selectedMethod === 'esewa') && (
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-8">
                        <h3 className="font-semibold text-blue-300 mb-2">
                            {selectedMethod === 'khalti' ? 'Khalti' : 'eSewa'} Test Credentials
                        </h3>
                        {selectedMethod === 'khalti' ? (
                            <div className="text-sm text-gray-300 space-y-1">
                                <p>• Test ID: 9800000000 to 9800000005</p>
                                <p>• MPIN: 1111</p>
                                <p>• OTP: 987654</p>
                            </div>
                        ) : (
                            <div className="text-sm text-gray-300 space-y-1">
                                <p>• eSewa ID: 9806800001</p>
                                <p>• Password: Nepal@123</p>
                                <p>• MPIN: 1122</p>
                                <p>• Token: 123456</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Pay Button */}
                <button
                    onClick={handlePayment}
                    disabled={processing}
                    className="btn-primary w-full"
                >
                    {processing ? 'Processing...' : `Pay ₹${bookingData.total}`}
                </button>
            </div>
        </div>
    );
};

export default PaymentGateway;
