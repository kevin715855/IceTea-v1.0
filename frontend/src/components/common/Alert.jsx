import React from 'react';
import PropTypes from 'prop-types';
import { STATUS_TYPES } from '../../constants';

const Alert = ({
    type = STATUS_TYPES.INFO,
    message,
    title,
    onClose,
    className = ''
}) => {
    const typeStyles = {
        success: {
            container: 'bg-green-50 border-green-200 text-green-800',
            icon: '✓',
            iconColor: 'text-green-500',
        },
        error: {
            container: 'bg-red-50 border-red-200 text-red-800',
            icon: '✗',
            iconColor: 'text-red-500',
        },
        warning: {
            container: 'bg-yellow-50 border-yellow-200 text-yellow-800',
            icon: '⚠',
            iconColor: 'text-yellow-500',
        },
        info: {
            container: 'bg-blue-50 border-blue-200 text-blue-800',
            icon: 'ℹ',
            iconColor: 'text-blue-500',
        },
    };

    const style = typeStyles[type] || typeStyles.info;

    return (
        <div className={`border rounded-lg p-4 ${style.container} ${className}`} role="alert">
            <div className="flex">
                <div className={`flex-shrink-0 ${style.iconColor} text-xl mr-3`}>
                    {style.icon}
                </div>
                <div className="flex-1">
                    {title && <h3 className="font-semibold mb-1">{title}</h3>}
                    <p className="text-sm">{message}</p>
                </div>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="flex-shrink-0 ml-3 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}
            </div>
        </div>
    );
};

Alert.propTypes = {
    type: PropTypes.oneOf(Object.values(STATUS_TYPES)),
    message: PropTypes.string.isRequired,
    title: PropTypes.string,
    onClose: PropTypes.func,
    className: PropTypes.string,
};

export default Alert;
