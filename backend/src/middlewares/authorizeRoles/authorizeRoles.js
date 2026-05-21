const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.userRole) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        if (!allowedRoles.includes(req.userRole)) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        return next();
    };
};

module.exports = authorizeRoles;