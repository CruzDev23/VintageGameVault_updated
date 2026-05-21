const jwt = require('jsonwebtoken');
const authUser = require('./authUser');

jest.mock('jsonwebtoken');

describe('AuthUser Middleware', () => {
    beforeEach(() => {
        process.env.JWT_SECRET = 'secret';
        jest.clearAllMocks();
    });

    it('Should call next when token is valid', () => {
        const req = { header: jest.fn().mockReturnValue('Bearer token') };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        const next = jest.fn();
        jwt.verify.mockReturnValue({ userId: '123', role: 'admin', isActive: true });

        authUser(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(req.userId).toBe('123');
        expect(req.userRole).toBe('admin');
    });

    it('Should return 403 when user is inactive', () => {
        const req = { header: jest.fn().mockReturnValue('Bearer token') };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        const next = jest.fn();
        jwt.verify.mockReturnValue({ userId: '123', role: 'user', isActive: false });

        authUser(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith({ message: 'User account is inactive' });
        expect(next).not.toHaveBeenCalled();
    });

    it('Should return 401 when token is missing', () => {
        const req = { header: jest.fn().mockReturnValue(null) };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        const next = jest.fn();

        authUser(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });
});
