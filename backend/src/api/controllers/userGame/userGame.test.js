const UserGame = require('../../models/userGame');
const Product = require('../../models/product');
const { addUserGame, getUserGames, getUserGameById, updateUserGame, deleteUserGame } = require("./userGame");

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
    MockUserGame.findOne = jest.fn();
    MockUserGame.findById = jest.fn();
    MockUserGame.findOneAndUpdate = jest.fn();
    MockUserGame.findOneAndDelete = jest.fn();
    MockUserGame.deleteMany = jest.fn();

    return MockUserGame;
});

jest.mock('../../models/product', () => {
    const MockProduct = jest.fn();

    MockProduct.findOne = jest.fn();
    MockProduct.findOneAndDelete = jest.fn();

    return MockProduct;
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

    it('Should get one user game by id successfully', async () => {
        const req = {
            userId: 'user-id-123',
            params: {
                id: 'mock-usergame-id'
            }
        };

        const res = {
            json: jest.fn().mockReturnThis(),
            status: jest.fn().mockReturnThis()
        };

        const userGame = {
            _id: 'mock-usergame-id',
            userId: 'user-id-123',
            gameId: 'game-id-123',
            status: 'completed'
        };

        UserGame.findOne.mockReturnValue({
            populate: jest.fn().mockResolvedValue(userGame)
        });

        await getUserGameById(req, res);

        expect(UserGame.findOne).toHaveBeenCalledWith({ _id: 'mock-usergame-id', userId: 'user-id-123' });
        expect(res.json).toHaveBeenCalledWith(userGame);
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
        Product.findOne.mockResolvedValue(null);
        await deleteUserGame(req, res);

        expect(UserGame.findOneAndDelete).toHaveBeenCalledWith({ _id: 'mock-usergame-id', userId: 'user-id-123' });
        expect(res.json).toHaveBeenCalledWith({ message: 'User game deleted successfully' });
    });

    it('Should delete the related product when the user owns it', async () => {
        const req = {
            userId: 'user-id-123',
            params: {
                id: 'mock-usergame-id'
            }
        };

        const res = {
            json: jest.fn().mockReturnThis(),
            status: jest.fn().mockReturnThis()
        };

        UserGame.findOneAndDelete.mockResolvedValue({
            _id: 'mock-usergame-id',
            userId: 'user-id-123',
            gameId: 'mock-product-id'
        });
        Product.findOne.mockResolvedValue({ _id: 'mock-product-id', createdBy: 'user-id-123' });
        Product.findOneAndDelete.mockResolvedValue({ _id: 'mock-product-id' });

        await deleteUserGame(req, res);

        expect(Product.findOne).toHaveBeenCalledWith({ _id: 'mock-product-id', createdBy: 'user-id-123' });
        expect(UserGame.deleteMany).toHaveBeenCalledWith({ gameId: 'mock-product-id' });
        expect(Product.findOneAndDelete).toHaveBeenCalledWith({ _id: 'mock-product-id', createdBy: 'user-id-123' });
        expect(res.json).toHaveBeenCalledWith({ message: 'User game deleted successfully' });
    });

});
