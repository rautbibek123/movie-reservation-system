import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { MessageSquare, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import BackButton from '../components/common/BackButton';

const Feedback = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        subject: '',
        message: ''
    });

    const submitMutation = useMutation({
        mutationFn: (data) => api.post('/feedback', data),
        onSuccess: () => {
            toast.success('Feedback submitted successfully! Thank you for your input.');
            setFormData({ subject: '', message: '' });
            setTimeout(() => navigate('/'), 2000);
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to submit feedback');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.subject.trim() || !formData.message.trim()) {
            toast.error('Please fill in all fields');
            return;
        }

        submitMutation.mutate(formData);
    };

    return (
        <div className="container mx-auto px-4 py-12">
            <BackButton />

            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <div className="bg-blue-600/20 p-4 rounded-full">
                            <MessageSquare className="w-12 h-12 text-blue-500" />
                        </div>
                    </div>
                    <h1 className="text-4xl font-bold gradient-text mb-2">Send Us Feedback</h1>
                    <p className="text-gray-400">
                        We'd love to hear from you! Share your thoughts, suggestions, or report issues.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="card space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Subject <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                            className="input-field"
                            placeholder="Brief description of your feedback"
                            maxLength={200}
                            required
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            {formData.subject.length}/200 characters
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Message <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            className="input-field min-h-[200px] resize-y"
                            placeholder="Tell us more about your feedback..."
                            maxLength={1000}
                            required
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            {formData.message.length}/1000 characters
                        </p>
                    </div>

                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                        <p className="text-sm text-blue-300">
                            <strong>Note:</strong> Your feedback will be sent directly to our admin team via email.
                            We typically respond within 24-48 hours.
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={submitMutation.isPending}
                        className="btn-primary w-full flex items-center justify-center gap-2"
                    >
                        {submitMutation.isPending ? (
                            'Sending...'
                        ) : (
                            <>
                                <Send className="w-5 h-5" />
                                Submit Feedback
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <p className="text-gray-400 text-sm">
                        Your feedback helps us improve CineBook for everyone. Thank you! 🎬
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Feedback;
