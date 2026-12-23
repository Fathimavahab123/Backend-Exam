const multer = require('multer');
const AppError = require('../utils/AppError');

// 404 handler for undefined routes
const notFoundMiddleware = (req, res, next) => {
    next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

// Centralized error handling middleware
const errorMiddleware = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';

    // Handle Multer errors
    if (err instanceof multer.MulterError) {
        statusCode = 400;
        if (err.code === 'LIMIT_FILE_SIZE') {
            message = 'File size too large. Maximum allowed size is 5MB.';
        } else {
            message = err.message;
        }
    }

    // Handle Mongoose invalid ObjectId
    if (err.name === 'CastError') {
        statusCode = 400;
        message = `Invalid ${err.path}: ${err.value}`;
    }

    // Handle Mongoose validation errors
    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = Object.values(err.errors)
            .map((val) => val.message)
            .join(', ');
    }

    // Handle MongoDB duplicate key errors
    if (err.code === 11000) {
        statusCode = 400;
        const field = Object.keys(err.keyValue || {})[0] || 'field';
        message = `Duplicate value for ${field}. Please use another value.`;
    }

    // Handle malformed JSON request bodies
    if (err.type === 'entity.parse.failed') {
        statusCode = 400;
        message = 'Invalid JSON payload.';
    }

    // Handle JWT errors
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Invalid or expired token. Please login.';
    }

    if (statusCode === 500) {
        console.error('Server Error:', err);
    }

    res.status(statusCode).json({
        success: false,
        message,
        data: null,
    });
};

module.exports = {
    notFoundMiddleware,
    errorMiddleware,
};
