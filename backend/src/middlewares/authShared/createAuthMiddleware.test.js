const jwt = require('jsonwebtoken');
const createAuthMiddleware = require('./createAuthMiddleware');

jest.mock('jsonwebtoken');

describe('createAuthMiddleware', () => {
	beforeEach(() => {
		process.env.JWT_SECRET = 'secret';
		jest.clearAllMocks();
	});

	it('should call next when token is valid', () => {
		const middleware = createAuthMiddleware();
		const req = { header: jest.fn().mockReturnValue('Bearer token') };
		const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
		const next = jest.fn();

		jwt.verify.mockReturnValue({ userId: '123', role: 'admin', isActive: true });

		middleware(req, res, next);

		expect(next).toHaveBeenCalled();
		expect(req.userId).toBe('123');
		expect(req.userRole).toBe('admin');
	});

	it('should return 401 when token is missing', () => {
		const middleware = createAuthMiddleware();
		const req = { header: jest.fn().mockReturnValue(null) };
		const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
		const next = jest.fn();

		middleware(req, res, next);

		expect(res.status).toHaveBeenCalledWith(401);
		expect(res.json).toHaveBeenCalledWith({ message: 'Authorization header missing' });
		expect(next).not.toHaveBeenCalled();
	});
});
