const userRouter = require('express').Router();
const { registerUser, updateUser, getUserProfile, loginUser } = require('../controllers/user/user');
const authUser = require('../../middlewares/authUser/authUser');

userRouter.post('/register', registerUser);
userRouter.put('/update', authUser, updateUser);
userRouter.get('/profile', authUser, getUserProfile);
userRouter.post(`/login`, loginUser);

module.exports = userRouter;