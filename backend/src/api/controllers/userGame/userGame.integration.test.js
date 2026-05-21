const request = require('supertest');
const app = require('../../../../app');
const UserGame = require('../../models/userGame');

jest.mock('../../models/userGame', () => ({
    find: jest.fn(),
    create: jest.fn(),
    findOne: jest.fn()
}));

jest.mock('../../../middlewares/authUser/authUser', () => (req, res, next) => {
    req.userId = 'mock-user-id';
    next();
});

describe('GET /api/v1/user-games', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should return 200 and a list of user games', async () => {
        const mockUserGames = [
            { _id: '1', userId: 'mock-user-id', gameId: 'game-1', status: 'playing' },
            { _id: '2', userId: 'mock-user-id', gameId: 'game-2', status: 'completed' }
        ];

        UserGame.find.mockReturnValue({
            populate: jest.fn().mockResolvedValue(mockUserGames)
        });

        const res = await request(app).get('/api/v1/user-games');

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBe(2);
    });

    it('should return 200 with empty array when no user games exist', async () => {
        UserGame.find.mockReturnValue({
            populate: jest.fn().mockResolvedValue([])
        });

        const res = await request(app).get('/api/v1/user-games');

        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });

    it('should return 500 if there is a server error', async () => {
        UserGame.find.mockReturnValue({
            populate: jest.fn().mockRejectedValue(new Error('DB error'))
        });

        const res = await request(app).get('/api/v1/user-games');

        expect(res.status).toBe(500);
        expect(res.body).toHaveProperty('message', 'Error retrieving user games');
    });
});

describe('GET /api/v1/user-games/:id', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should return 200 and one user game', async () => {
        const mockUserGame = { _id: '1', userId: 'mock-user-id', gameId: 'game-1', status: 'owned' };

        UserGame.findOne.mockReturnValue({
            populate: jest.fn().mockResolvedValue(mockUserGame)
        });

        const res = await request(app).get('/api/v1/user-games/1');

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('_id', '1');
    });

    it('should return 404 when user game does not exist', async () => {
        UserGame.findOne.mockReturnValue({
            populate: jest.fn().mockResolvedValue(null)
        });

        const res = await request(app).get('/api/v1/user-games/404');

        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty('message', 'User game not found');
    });
});
