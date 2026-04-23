import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const BackButton = ({ className = '' }) => {
    const navigate = useNavigate();

    return (
        <button
            onClick={() => navigate(-1)}
            className={`flex items-center text-gray-400 hover:text-white transition-colors mb-6 ${className}`}
        >
            <ArrowLeft className="w-5 h-5 mr-2" />
            <span>Back</span>
        </button>
    );
};

export default BackButton;
