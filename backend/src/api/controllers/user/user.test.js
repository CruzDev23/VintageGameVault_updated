const User = require('../../models/user');
const bcrypt = require('bcrypt');
const { generateToken } = require('../../../utils/jwt');
const {
    registerUser,
    updateUser,
    loginUser,
    getUserProfile,
    getUsers,
    getUserById,
    deleteUser
} = require('./user');

jest.mock('../../models/user', () => {
    const MockUser = jest.fn().mockImplementation((data) => ({
        ...data,
        save: jest.fn().mockResolvedValue(true)
    }));

    MockUser.findOne = jest.fn();
    MockUser.findByIdAndUpdate = jest.fn();
    MockUser.findByIdAndDelete = jest.fn();
    MockUser.find = jest.fn();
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
        generateToken.mockReturnValue('fake-jwt-token');

        await registerUser(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(generateToken).toHaveBeenCalledWith(expect.objectContaining({
            username: 'testuser',
            email: 'test@example.com'
        }));
        expect(res.json).toHaveBeenCalledWith({ token: 'fake-jwt-token', message: 'User registered successfully' });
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
        expect(generateToken).toHaveBeenCalledWith(expect.objectContaining({
            _id: 'user-123',
            email: 'test@example.com'
        }));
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

    it('should fetch users list successfully', async () => {
        const req = {};
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        User.find.mockReturnValue({
            select: jest.fn().mockResolvedValue([
                { _id: 'user-1', username: 'u1', email: 'u1@test.com' }
            ])
        });

        await getUsers(req, res);

        expect(res.json).toHaveBeenCalledWith({
            users: [{ _id: 'user-1', username: 'u1', email: 'u1@test.com' }]
        });
    });

    it('should fetch one user by id successfully', async () => {
        const req = { params: { id: 'user-1' } };
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        User.findById = jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({ _id: 'user-1', username: 'u1', email: 'u1@test.com' })
        });

        await getUserById(req, res);

        expect(res.json).toHaveBeenCalledWith({
            user: { _id: 'user-1', username: 'u1', email: 'u1@test.com' }
        });
    });

    it('should delete own user successfully', async () => {
        const req = { userId: 'user-1', params: { id: 'user-1' } };
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        User.findByIdAndDelete.mockResolvedValue({
            _id: 'user-1',
            username: 'u1',
            email: 'u1@test.com',
            img: 'avatar.png'
        });

        await deleteUser(req, res);

        expect(res.json).toHaveBeenCalledWith({
            message: 'User deleted successfully',
            user: {
                _id: 'user-1',
                username: 'u1',
                email: 'u1@test.com',
                img: 'avatar.png'
            }
        });
    });
});

