import React from 'react';
import PropTypes from 'prop-types';

const Card = ({
    children,
    title,
    subtitle,
    className = '',
    headerClassName = '',
    bodyClassName = '',
    ...props
}) => {
    return (
        <div className={`bg-white rounded-lg shadow-md overflow-hidden ${className}`} {...props}>
            {(title || subtitle) && (
                <div className={`p-6 border-b border-gray-200 ${headerClassName}`}>
                    {title && <h2 className="text-2xl font-bold text-gray-800">{title}</h2>}
                    {subtitle && <p className="text-gray-600 mt-2">{subtitle}</p>}
                </div>
            )}
            <div className={`p-6 ${bodyClassName}`}>
                {children}
            </div>
        </div>
    );
};

Card.propTypes = {
    children: PropTypes.node.isRequired,
    title: PropTypes.string,
    subtitle: PropTypes.string,
    className: PropTypes.string,
    headerClassName: PropTypes.string,
    bodyClassName: PropTypes.string,
};

export default Card;
