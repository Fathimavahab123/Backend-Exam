const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new AppError('Authorization failed. Token missing.', 401));
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
        return next(new AppError('Authorization failed. Token missing.', 401));
    }

    try {
        const jwtResponse = jwt.verify(token, process.env.JWTSECRET);
        req.payload = jwtResponse.userMail;
        req.user = jwtResponse;
        next();
    } catch (error) {
        return next(new AppError('Invalid or expired token. Please login.', 401));
    }
};

module.exports = authMiddleware;
