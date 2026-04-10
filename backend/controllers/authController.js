import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret', {
        expiresIn: '30d',
    });
};

export const loginUser = async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({ username });

        if (user && (await user.matchPassword(password))) {
            res.json({
                message: 'Login successful',
                user: {
                    _id: user._id,
                    username: user.username,
                    role: user.role,
                    score: user.score,
                    trainerId: user.trainerId,
                    token: generateToken(user._id),
                }
            });
        } else {
            res.status(401).json({ message: 'Invalid username or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const registerUser = async (req, res) => {
    try {
        const { username, password, role, trainerId, performanceRole } = req.body;

        const userExists = await User.findOne({ username });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }
        
        let userData = { username, password, role: role || 'Trainer' };
        if (userData.role === 'Trainee') {
            if (!trainerId) return res.status(400).json({ message: 'Trainer ID is required for a Trainee' });
            userData.trainerId = trainerId;
            userData.performanceRole = performanceRole || 'Trainee';
        }

        const user = await User.create(userData);

        if (user) {
            res.status(201).json({
                message: 'Registration successful',
                user: {
                    _id: user._id,
                    username: user.username,
                    role: user.role,
                    token: generateToken(user._id),
                }
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
