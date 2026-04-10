import Message from '../models/Message.js';
import User from '../models/User.js';

export const postQuery = async (req, res) => {
    try {
        if (req.user.role !== 'Trainee') return res.status(403).json({ message: 'Only trainees can post queries' });
        
        const message = new Message({
            sender: req.user._id,
            receiver: req.user.trainerId,
            text: req.body.text
        });

        await message.save();
        req.io.emit('new_query', message); // Real-time chat integration
        res.status(201).json(message);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getQueries = async (req, res) => {
    try {
        let queries;
        if (req.user.role === 'Trainer') {
            queries = await Message.find({ receiver: req.user._id }).populate('sender', 'username').sort({ createdAt: -1 });
        } else {
            queries = await Message.find({ sender: req.user._id }).populate('receiver', 'username').sort({ createdAt: -1 });
        }
        res.json(queries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
