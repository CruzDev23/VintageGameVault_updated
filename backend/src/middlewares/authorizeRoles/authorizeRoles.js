const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.userRole) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        const normalizedUserRole = String(req.userRole).trim().toLowerCase();
        const normalizedAllowedRoles = allowedRoles.map((role) => String(role).trim().toLowerCase());

        if (!normalizedAllowedRoles.includes(normalizedUserRole)) {
            return res.status(403).json({ message: 'Unable to upload product' });
        }

        return next();
    };
};

module.exports = authorizeRoles;