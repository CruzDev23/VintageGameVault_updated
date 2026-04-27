const { generateToken, verifyToken } = require('./jwt');

describe('JWT Utility', () => {
    beforeEach(() => {
        process.env.JWT_SECRET = 'test-secret-key';
    });

    it(`Should generate and verify a valid JWT token`, () => {
        const userId = 'user-id-123';
        const token = generateToken(userId);

        expect(typeof token).toBe('string');
        const decoded = verifyToken(token);
        expect(decoded.userId).toBe(userId);
    });

    it(`Should throw error for invalid token`, () => {
        expect(() => verifyToken('invalid.token.here')).toThrow();
    });
});