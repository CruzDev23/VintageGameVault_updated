const userRouter = require('express').Router();
const {
	registerUser,
	updateUser,
	getUserProfile,
	loginUser,
	getUsers,
	getUserById,
	deleteUser
} = require('../controllers/user/user');
const authUser = require('../../middlewares/authUser/authUser');
const authorizeRoles = require('../../middlewares/authorizeRoles/authorizeRoles');

userRouter.post('/register', registerUser);
userRouter.put('/update', authUser, updateUser);
userRouter.get('/profile', authUser, getUserProfile);
userRouter.post(`/login`, loginUser);
userRouter.get('/', authUser, authorizeRoles('admin'), getUsers);
userRouter.get('/:id', authUser, authorizeRoles('admin'), getUserById);
userRouter.delete('/:id', authUser, authorizeRoles('admin'), deleteUser);

module.exports = userRouter;