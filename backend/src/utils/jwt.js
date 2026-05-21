const jwt = require('jsonwebtoken');

const generateToken = (userData) => {
    const payload = typeof userData === 'object'
        ? {
            userId: userData.id || userData._id,
            role: userData.role || 'user',
            isActive: userData.isActive !== false
        }
        : {
            userId: userData,
            role: 'user',
            isActive: true
        };

    return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const verifyToken = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET);
}

module.exports = { generateToken, verifyToken };