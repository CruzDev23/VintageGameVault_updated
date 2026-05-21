const UserGame = require('../../models/userGame');
const Product = require('../../models/product');

const addUserGame = async (req, res) => {
    try {
        const userId = req.userId;
        const productId = req.body.productId || req.body.gameId;
        const { status } = req.body;
        const newUserGame = await UserGame.create({ userId, gameId: productId, status });
        res.status(201).json(newUserGame);
    } catch (error) {
        res.status(500).json({ message: 'Error adding user game', error });
    }
};

const getUserGames = async (req, res) => {
    try {
        const userId = req.userId;
        const userGames = await UserGame.find({ userId }).populate('gameId');
        res.json(userGames);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving user games', error });
    }
};

const getUserGameById = async (req, res) => {
    try {
        const userId = req.userId;
        const { id } = req.params;

        const userGame = await UserGame.findOne({ _id: id, userId }).populate('gameId');

        if (!userGame) {
            return res.status(404).json({ message: 'User game not found' });
        }

        return res.json(userGame);
    } catch (error) {
        return res.status(500).json({ message: 'Error retrieving user game', error });
    }
};

const updateUserGame = async (req, res) => {
    try {
        const userId = req.userId;
        const { id } = req.params;
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({ message: 'Status is required' });
        }

        const updatedUserGame = await UserGame.findOneAndUpdate(
            { _id: id, userId },
            { status },
            { new: true, runValidators: true }
        );

        if (!updatedUserGame) {
            return res.status(404).json({ message: 'User game not found' });
        }

        res.json(updatedUserGame);
    } catch (error) {
        res.status(500).json({ message: 'Error updating user game', error });
    }
};

const deleteUserGame = async (req, res) => {
    try {
        const userId = req.userId;
        const { id } = req.params;

        const deletedUserGame = await UserGame.findOneAndDelete({ _id: id, userId });
        if (!deletedUserGame) {
            return res.status(404).json({ message: 'User game not found' });
        }

        const productId = deletedUserGame.productId || deletedUserGame.gameId;
        const ownedProduct = await Product.findOne({ _id: productId, createdBy: userId });

        if (ownedProduct) {
            await UserGame.deleteMany({ gameId: productId });
            await Product.findOneAndDelete({ _id: productId, createdBy: userId });
        }

        res.json({ message: 'User game deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting user game', error });
    }
}

module.exports = {
    addUserGame,
    getUserGames,
    getUserGameById,
    updateUserGame,
    deleteUserGame,
};