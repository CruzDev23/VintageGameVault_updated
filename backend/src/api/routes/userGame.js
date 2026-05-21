const userGameRoutes = require('express').Router();
const { addUserGame, getUserGames, getUserGameById, updateUserGame, deleteUserGame } = require('../controllers/userGame/userGame');
const authUser = require('../../middlewares/authUser/authUser');

userGameRoutes.post('/', authUser, addUserGame);
userGameRoutes.get('/', authUser, getUserGames);
userGameRoutes.get('/:id', authUser, getUserGameById);
userGameRoutes.put('/:id', authUser, updateUserGame);
userGameRoutes.delete('/:id', authUser, deleteUserGame);

module.exports = userGameRoutes;