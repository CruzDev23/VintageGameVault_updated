const userGameRoutes = require('express').Router();
const { addUserGame, getUserGames, updateUserGame, deleteUserGame } = require('../controllers/userGame/userGame');
const authUser = require('../../middlewares/authUser/authUser');

userGameRoutes.post('/', authUser, addUserGame);
userGameRoutes.get('/', authUser, getUserGames);
userGameRoutes.put('/:id', authUser, updateUserGame);
userGameRoutes.delete('/:id', authUser, deleteUserGame);

module.exports = userGameRoutes;