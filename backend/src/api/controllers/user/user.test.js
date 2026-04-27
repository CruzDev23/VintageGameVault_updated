const User = require('../../models/user');
const bcrypt = require('bcrypt');
const { generateToken } = require('../../../utils/jwt');
const { registerUser, updateUser, loginUser, getUserProfile } = require('./user');

jest.mock('../../models/user', () => {
    const MockUser = jest.fn().mockImplementation((data) => ({
        ...data,
        save: jest.fn().mockResolvedValue(true)
    }));

    MockUser.findOne = jest.fn();
    MockUser.findByIdAndUpdate = jest.fn();
    return MockUser;
});

jest.mock('bcrypt', () => ({
    hash: jest.fn(),
    compare: jest.fn()
}));

jest.mock('../../../utils/jwt', () => ({
    generateToken: jest.fn()
}));

describe('User Controller', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should register user profile successfully', async () => {
        const req = {
            body: {
                username: 'testuser',
                email: 'test@example.com',
                password: '123456'
            }
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        User.findOne.mockResolvedValue(null);
        bcrypt.hash.mockResolvedValue('hashed-password');

        await registerUser(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({ token: expect.any(String), message: 'User registered successfully' });
    });

    it('should return 404 when updating a user that does not exist', async () => {
        const req = {
            userId: 'user-id-123',
            body: {
                username: 'newname'
            }
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        User.findOne.mockResolvedValue(null);
        User.findByIdAndUpdate.mockReturnValue({
            select: jest.fn().mockResolvedValue(null)
        });

        await updateUser(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: 'User not found' });
    });

    it('should login user successfully', async () => {
        const req = {
            body: {
                email: 'test@example.com',
                password: '123456'
            }
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        User.findOne.mockResolvedValue({
            _id: 'user-123',
            username: 'testuser',
            email: 'test@example.com',
            img: 'avatar.png',
            password: 'hashed-password'
        });
        bcrypt.compare.mockResolvedValue(true);
        generateToken.mockReturnValue('fake-jwt-token');

        await loginUser(req, res);

        expect(User.findOne).toHaveBeenCalledWith({ email: 'test@example.com' });
        expect(bcrypt.compare).toHaveBeenCalledWith('123456', 'hashed-password');
        expect(generateToken).toHaveBeenCalledWith('user-123');
        expect(res.json).toHaveBeenCalledWith({
            message: 'Login successful',
            token: 'fake-jwt-token',
            user: {
                id: 'user-123',
                username: 'testuser',
                email: 'test@example.com',
                img: 'avatar.png'
            }
        });
    });

it('should fetch the user profile successfully', async () => {
        const req = {
            userId: 'user-123'
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        User.findById = jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
                _id: 'user-123',
                username: 'testuser',
                email: 'test@example.com'
            })
        });

        await getUserProfile(req, res);

        expect(User.findById).toHaveBeenCalledWith('user-123');
        expect(res.json).toHaveBeenCalledWith({
            user: {
                _id: 'user-123',
                username: 'testuser',
                email: 'test@example.com'
            }
        });
    });
});

