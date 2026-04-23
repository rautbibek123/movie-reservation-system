import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { authService } from '../../services';
import { setCredentials } from '../../store/authSlice';
import { Mail, ArrowLeft } from 'lucide-react';

const VerifyEmail = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();

    const email = location.state?.email;
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [timeLeft, setTimeLeft] = useState(180); // 3 minutes in seconds
    const [canResend, setCanResend] = useState(false);

    useEffect(() => {
        if (!email) {
            navigate('/register');
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    setCanResend(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [email, navigate]);

    const handleOtpChange = (index, value) => {
        if (!/^\d*$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 5) {
            document.getElementById(`otp-${index + 1}`)?.focus();
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            document.getElementById(`otp-${index - 1}`)?.focus();
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        const otpCode = otp.join('');

        if (otpCode.length !== 6) {
            setError('Please enter complete OTP');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await authService.verifyOTP(email, otpCode);
            setSuccess('Email verified successfully!');

            // Store token and user data using Redux
            dispatch(setCredentials({
                user: response.user,
                token: response.token
            }));

            setTimeout(() => {
                navigate('/');
            }, 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Verification failed');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (!canResend) return;

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            await authService.resendOTP(email);
            setSuccess('OTP sent successfully!');
            setTimeLeft(180);
            setCanResend(false);
            setOtp(['', '', '', '', '', '']);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to resend OTP');
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black px-4">
            <div className="max-w-md w-full">
                <button
                    onClick={() => navigate('/register')}
                    className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Register
                </button>

                <div className="bg-gray-800/50 backdrop-blur-sm p-8 rounded-xl border border-gray-700 shadow-2xl">
                    <div className="flex justify-center mb-6">
                        <div className="bg-blue-600/20 p-4 rounded-full">
                            <Mail className="w-12 h-12 text-blue-500" />
                        </div>
                    </div>

                    <h2 className="text-3xl font-bold text-center gradient-text mb-2">
                        Verify Your Email
                    </h2>
                    <p className="text-gray-400 text-center mb-6">
                        We've sent a 6-digit OTP to<br />
                        <span className="text-white font-medium">{email}</span>
                    </p>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg mb-4">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="bg-green-500/10 border border-green-500/50 text-green-400 px-4 py-3 rounded-lg mb-4">
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleVerify} className="space-y-6">
                        <div className="flex gap-2 justify-center">
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    id={`otp-${index}`}
                                    type="text"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(index, e)}
                                    className="w-12 h-14 text-center text-2xl font-bold bg-gray-700 border-2 border-gray-600 rounded-lg focus:border-blue-500 focus:outline-none transition-colors"
                                    disabled={loading}
                                />
                            ))}
                        </div>

                        <div className="text-center">
                            {timeLeft > 0 ? (
                                <p className="text-gray-400 text-sm">
                                    OTP expires in <span className="text-blue-400 font-semibold">{formatTime(timeLeft)}</span>
                                </p>
                            ) : (
                                <p className="text-red-400 text-sm font-semibold">
                                    OTP has expired
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading || otp.join('').length !== 6}
                            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Verifying...' : 'Verify Email'}
                        </button>

                        <button
                            type="button"
                            onClick={handleResend}
                            disabled={!canResend || loading}
                            className="btn-secondary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {canResend ? 'Resend OTP' : `Resend in ${formatTime(timeLeft)}`}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;
