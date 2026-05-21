const User = require('../../models/user');
const bcrypt = require('bcrypt');
const { generateToken } = require('../../../utils/jwt');

const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Username, email, and password are required' });
        }

        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(400).json({ message: 'User with this email or username already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            username,
            email,
            password: hashedPassword
        });

        await newUser.save();
        res.status(201).json({ 
            token: generateToken(newUser),
            message: 'User registered successfully'
         });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Error registering user' });
    }
};

const updateUser = async (req, res) => {
    try {
        const { username, email, img } = req.body;

        const updateData = {};
        if (username) updateData.username = username;
        if (email) updateData.email = email;
        if (img !== undefined) updateData.img = img;


        if (username || email) {
            const existingUser = await User.findOne({
                $or: [
                    username ? { username } : null,
                    email ? { email } : null
                ].filter(Boolean),
                _id: { $ne: req.userId }
            });
            if (existingUser) {
                return res.status(400).json({ message: 'Username or email already taken' });
            }
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.userId,
            updateData,
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            message: 'Profile updated successfully',
            user: updatedUser
        });

    } catch (error) {
        console.error('Update error:', error);
        res.status(500).json({ message: 'Error updating profile' });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = generateToken(user);

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                img: user.img
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Error logging in' });
    }
};

const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({ user });
    } catch (error) {
        console.error('Get user profile error:', error);
        res.status(500).json({ message: 'Error fetching user profile' });
    }
};

const getUsers = async (_req, res) => {
    try {
        const users = await User.find().select('-password');
        return res.json({ users });
    } catch (error) {
        console.error('Get users error:', error);
        return res.status(500).json({ message: 'Error fetching users' });
    }
};

const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.json({ user });
    } catch (error) {
        console.error('Get user by id error:', error);
        return res.status(500).json({ message: 'Error fetching user' });
    }
};

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (req.userRole !== 'admin' && String(req.userId) !== String(id)) {
            return res.status(403).json({ message: 'You can only delete your own user' });
        }

        const deletedUser = await User.findByIdAndDelete(id);

        if (!deletedUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.json({
            message: 'User deleted successfully',
            user: {
                _id: deletedUser._id,
                username: deletedUser.username,
                email: deletedUser.email,
                img: deletedUser.img
            }
        });
    } catch (error) {
        console.error('Delete user error:', error);
        return res.status(500).json({ message: 'Error deleting user' });
    }
};

module.exports = {
    registerUser,
    updateUser,
    loginUser,
    getUserProfile,
    getUsers,
    getUserById,
    deleteUser
};