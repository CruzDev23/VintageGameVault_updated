const { generateToken, verifyToken } = require('./jwt');

describe('JWT Utility', () => {
    beforeEach(() => {
        process.env.JWT_SECRET = 'test-secret-key';
    });

    it(`Should generate and verify a valid JWT token`, () => {
        const userData = {
            _id: 'user-id-123',
            role: 'admin',
            isActive: true
        };
        const token = generateToken(userData);

        expect(typeof token).toBe('string');
        const decoded = verifyToken(token);
        expect(decoded.userId).toBe(userData._id);
        expect(decoded.role).toBe('admin');
        expect(decoded.isActive).toBe(true);
    });

    it(`Should throw error for invalid token`, () => {
        expect(() => verifyToken('invalid.token.here')).toThrow();
    });
});