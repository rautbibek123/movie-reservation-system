import { useNavigate, useSearchParams } from 'react-router-dom';
import { XCircle } from 'lucide-react';

const EsewaFailure = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const error = searchParams.get('error') || 'Payment was cancelled or failed';

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="card max-w-md w-full text-center">
                <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">Payment Failed</h2>
                <p className="text-gray-400 mb-4">{error}</p>
                <div className="flex gap-4 justify-center">
                    <button onClick={() => navigate('/checkout')} className="btn-secondary">
                        Try Again
                    </button>
                    <button onClick={() => navigate('/')} className="btn-primary">
                        Go to Home
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EsewaFailure;
