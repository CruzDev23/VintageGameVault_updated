const jwt = require('jsonwebtoken');

const createAuthMiddleware = (errorPrefix = 'Token verification failed:') => {
    return (req, res, next) => {
        const authHeader = req.header('Authorization');
        if (!authHeader) {
            return res.status(401).json({ message: 'Authorization header missing' });
        }

        const parts = authHeader.split(' ');
        if (parts.length !== 2 || parts[0] !== 'Bearer') {
            return res.status(401).json({ message: 'Malformed authorization header' });
        }

        const token = parts[1];
        if (!token) {
            return res.status(401).json({ message: 'Token not provided' });
        }

        const secret = process.env.JWT_SECRET;
        if (!secret) {
            console.error('JWT_SECRET is not defined in environment');
            return res.status(500).json({ message: 'Server configuration error' });
        }

        try {
            const decoded = jwt.verify(token, secret);

            if (decoded.isActive === false) {
                return res.status(403).json({ message: 'User account is inactive' });
            }

            req.userId = decoded.userId;
            req.userRole = decoded.role || 'user';
            req.user = decoded;
            next();
        } catch (err) {
            console.error(errorPrefix, err.message);
            if (err.name === 'TokenExpiredError') {
                return res.status(401).json({ message: 'Token expired' });
            }
            return res.status(401).json({ message: 'Invalid token' });
        }
    };
};

module.exports = createAuthMiddleware;
