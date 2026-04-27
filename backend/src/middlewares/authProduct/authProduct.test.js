const jwt = require('jsonwebtoken');
const authProduct = require('./authProduct');

jest.mock('jsonwebtoken');

describe('AuthProduct Middleware', () => {
    beforeEach(() => {
        process.env.JWT_SECRET = 'secret';
        jest.clearAllMocks();
    });

    it('Should call next when token is valid', () => {
        const req = { header: jest.fn().mockReturnValue('Bearer token') };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        const next = jest.fn();
        jwt.verify.mockReturnValue({ userId: '123' });

        authProduct(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(req.userId).toBe('123');
    });

    it('Should return 401 when token is missing', () => {
        const req = { header: jest.fn().mockReturnValue(null) };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        const next = jest.fn();

        authProduct(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });
});
