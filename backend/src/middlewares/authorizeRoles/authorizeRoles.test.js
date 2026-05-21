const authorizeRoles = require('./authorizeRoles');

describe('AuthorizeRoles Middleware', () => {
    it('should call next when user role is allowed', () => {
        const req = { userRole: 'admin' };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        const next = jest.fn();

        authorizeRoles('admin')(req, res, next);

        expect(next).toHaveBeenCalled();
    });

    it('should return 403 when user role is not allowed', () => {
        const req = { userRole: 'user' };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        const next = jest.fn();

        authorizeRoles('admin')(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith({ message: 'Forbidden' });
        expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when user role is missing', () => {
        const req = {};
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        const next = jest.fn();

        authorizeRoles('admin')(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ message: 'Authentication required' });
        expect(next).not.toHaveBeenCalled();
    });
});