import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { CheckCircle, XCircle, Loader } from 'lucide-react';

const KhaltiVerify = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [status, setStatus] = useState('verifying'); // verifying, success, error

    useEffect(() => {
        const verifyPayment = async () => {
            try {
                const pidx = searchParams.get('pidx');
                const bookingId = searchParams.get('purchase_order_id');

                if (!pidx || !bookingId) {
                    setStatus('error');
                    return;
                }

                const response = await api.post('/payments/khalti/verify', {
                    pidx,
                    bookingId
                });

                if (response.data.success) {
                    setStatus('success');
                    setTimeout(() => {
                        navigate(`/payment-success/${bookingId}`);
                    }, 2000);
                } else {
                    setStatus('error');
                }
            } catch (error) {
                console.error('Khalti verification error:', error);
                setStatus('error');
            }
        };

        verifyPayment();
    }, [searchParams, navigate]);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="card max-w-md w-full text-center">
                {status === 'verifying' && (
                    <>
                        <Loader className="w-16 h-16 text-blue-500 mx-auto mb-4 animate-spin" />
                        <h2 className="text-2xl font-bold mb-2">Verifying Payment...</h2>
                        <p className="text-gray-400">Please wait while we confirm your payment</p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold mb-2">Payment Successful!</h2>
                        <p className="text-gray-400">Redirecting to booking confirmation...</p>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold mb-2">Payment Verification Failed</h2>
                        <p className="text-gray-400 mb-4">Unable to verify your payment</p>
                        <button onClick={() => navigate('/')} className="btn-primary">
                            Go to Home
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default KhaltiVerify;
