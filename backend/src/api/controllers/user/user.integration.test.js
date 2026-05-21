const request = require('supertest');
const app = require('../../../../app');
const User = require('../../models/user');

jest.mock('../../models/user', () => {
    const MockUser = jest.fn().mockImplementation((data) => ({
        ...data,
        save: jest.fn().mockResolvedValue({})
    }));
    MockUser.findOne = jest.fn();
    MockUser.findByIdAndUpdate = jest.fn();
    MockUser.findByIdAndDelete = jest.fn();
    MockUser.find = jest.fn();
    return MockUser;
});

jest.mock('bcrypt', () => ({
    hash: jest.fn().mockResolvedValue('hashed-password'),
    compare: jest.fn()
}));

jest.mock('../../../utils/jwt', () => ({
    generateToken: jest.fn().mockReturnValue('mock-token')
}));

jest.mock('../../../middlewares/authUser/authUser', () => (req, res, next) => {
    req.userId = 'mock-user-id';
    req.userRole = 'admin';
    next();
});

describe('POST /api/v1/users/register', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should return 201 when user registers successfully', async () => {
        User.findOne.mockResolvedValue(null);

        const res = await request(app)
            .post('/api/v1/users/register')
            .send({ username: 'testuser', email: 'test@test.com', password: '123456' });

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('token', 'mock-token');
        expect(res.body).toHaveProperty('message', 'User registered successfully');
    });

    it('should return 400 if user already exists', async () => {
        User.findOne.mockResolvedValue({ _id: 'existing-id' });

        const res = await request(app)
            .post('/api/v1/users/register')
            .send({ username: 'testuser', email: 'test@test.com', password: '123456' });

        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('message', 'User with this email or username already exists');
    });

    it('should return 400 if required fields are missing', async () => {
        const res = await request(app)
            .post('/api/v1/users/register')
            .send({ username: 'testuser' });

        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('message', 'Username, email, and password are required');
    });
});

describe('GET /api/v1/users', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should return users list', async () => {
        User.find.mockReturnValue({
            select: jest.fn().mockResolvedValue([
                { _id: 'user-1', username: 'u1', email: 'u1@test.com' }
            ])
        });

        const res = await request(app).get('/api/v1/users');

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('users');
        expect(Array.isArray(res.body.users)).toBe(true);
    });
});

describe('GET /api/v1/users/:id', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should return one user by id', async () => {
        User.findById = jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({ _id: 'user-1', username: 'u1', email: 'u1@test.com' })
        });

        const res = await request(app).get('/api/v1/users/user-1');

        expect(res.status).toBe(200);
        expect(res.body.user).toHaveProperty('_id', 'user-1');
    });
});

describe('DELETE /api/v1/users/:id', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should delete a user when requester is admin', async () => {
        User.findByIdAndDelete.mockResolvedValue({
            _id: 'another-user-id',
            username: 'u1',
            email: 'u1@test.com',
            img: ''
        });

        const res = await request(app).delete('/api/v1/users/another-user-id');

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('message', 'User deleted successfully');
    });
});
