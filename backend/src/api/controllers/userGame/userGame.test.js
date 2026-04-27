const UserGame = require('../../models/userGame');
const { addUserGame, getUserGames, updateUserGame, deleteUserGame } = require("./userGame");

jest.mock('../../models/userGame', () =>{
    const MockUserGame = jest.fn().mockImplementation((data) => ({
        _id: data?._id || 'mock-usergame-id',
        ...data,
        save: jest.fn().mockResolvedValue({
            _id: data?._id || 'mock-usergame-id',
            ...data
        })
    }));

    MockUserGame.create = jest.fn();
    MockUserGame.find = jest.fn();
    MockUserGame.findById = jest.fn();
    MockUserGame.findOneAndUpdate = jest.fn();
    MockUserGame.findOneAndDelete = jest.fn();

    return MockUserGame;
});

describe('UserGame Controller', () =>{
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it(`should add a user game successfully`, async () =>{
        const req= {
            userId: 'user-id-123',
            body: {
                gameId: 'game-id-123',
                status: 'playing'
            }
        };

        const res ={
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        const newUserGame = {
            _id: 'mock-usergame-id',
            userId: 'user-id-123',
            gameId: 'game-id-123',
            status: 'playing'
        };

        UserGame.create.mockResolvedValue(newUserGame);
        await addUserGame(req, res);

        expect(UserGame.create).toHaveBeenCalledWith({
            userId: 'user-id-123',
            gameId: 'game-id-123',
            status: 'playing'
        });
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith(newUserGame);
    });

    it(`Should get user games successfully`, async () =>{
        const req ={
            userId: 'user-id-123'
        };

        const res ={
            json: jest.fn().mockReturnThis(),
            status: jest.fn().mockReturnThis()
        };

        const userGames = {
            _id: 'mock-usergame-id',
            userId: 'user-id-123',
            gameId: 'game-id-123',
            status: 'playing'
        };

        const populateMock = jest.fn().mockResolvedValue([userGames]);
        UserGame.find.mockReturnValue({ populate: populateMock });
        await getUserGames(req, res);

        expect(UserGame.find).toHaveBeenCalledWith({ userId: 'user-id-123' });
        expect(populateMock).toHaveBeenCalledWith('gameId');
        expect(res.json).toHaveBeenCalledWith([userGames]);
    });

    it(`Should update user game successfully`, async () =>{
        const req ={
            userId: 'user-id-123',
            params: {
                id: 'mock-usergame-id'
            },
            body: {
                status: 'completed'
            }
        };

        const res ={
            json: jest.fn().mockReturnThis(),
            status: jest.fn().mockReturnThis()
        };

        const updatedUserGame = {
            _id: 'mock-usergame-id',
            userId: 'user-id-123',
            gameId: 'game-id-123',
            status: 'completed'
        };

        UserGame.findOneAndUpdate.mockResolvedValue(updatedUserGame);
        await updateUserGame(req, res);

        expect(UserGame.findOneAndUpdate).toHaveBeenCalledWith(
            { _id: 'mock-usergame-id', userId: 'user-id-123' },
            { status: 'completed' },
            { new: true, runValidators: true }
        );
        expect(res.json).toHaveBeenCalledWith(updatedUserGame);
    });

    it(`Should delete user game successfully`, async () =>{
        const req ={
            userId: 'user-id-123',
            params: {
                id: 'mock-usergame-id'
            }
        };

        const res ={
            json: jest.fn().mockReturnThis(),
            status: jest.fn().mockReturnThis()
        };

        const deletedUserGame = {
            _id: 'mock-usergame-id',
            userId: 'user-id-123',
            gameId: 'game-id-123',
            status: 'completed'
        };

        UserGame.findOneAndDelete.mockResolvedValue(deletedUserGame);
        await deleteUserGame(req, res);

        expect(UserGame.findOneAndDelete).toHaveBeenCalledWith({ _id: 'mock-usergame-id', userId: 'user-id-123' });
        expect(res.json).toHaveBeenCalledWith({ message: 'User game deleted successfully' });
    })

});