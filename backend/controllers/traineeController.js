import User from '../models/User.js';

function getPerformance(score) {
    if (score > 80) return 'good';
    if (score >= 50) return 'average';
    return 'needs-improvement';
}

export const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getTrainees = async (req, res) => {
    try {
        const { search = '', performance = 'all' } = req.query;
        const term = String(search).toLowerCase();

        // Fetch trainees only related to the logged in Trainer
        const query = { role: 'Trainee', trainerId: req.user._id };
        const allTrainees = await User.find(query);

        let filtered = allTrainees.filter(t =>
            t.username.toLowerCase().includes(term) ||
            t.performanceRole.toLowerCase().includes(term)
        );

        if (performance !== 'all') {
            filtered = filtered.filter(t => getPerformance(t.score) === performance);
        }

        res.json({
            trainees: filtered,
            total: allTrainees.length
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateScore = async (req, res) => {
    try {
        const trainee = await User.findOne({ _id: req.params.id, role: 'Trainee', trainerId: req.user._id });
        if (!trainee) return res.status(404).json({ message: 'Trainee not found' });
        
        if (req.body.score < 0 || req.body.score > 100) return res.status(400).json({ message: 'Score must be between 0 and 100' });
        
        trainee.score = Number(req.body.score);
        await trainee.save();
        
        req.io.emit('trainees_updated');
        req.io.emit('score_updated', { traineeId: trainee._id.toString(), score: trainee.score });
        res.json({ message: 'Score updated successfully', score: trainee.score });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteTrainee = async (req, res) => {
    try {
        const trainee = await User.findOne({ _id: req.params.id, role: 'Trainee', trainerId: req.user._id });
        if (!trainee) {
            return res.status(404).json({ message: 'Trainee not found' });
        }
        await trainee.deleteOne();
        req.io.emit('trainees_updated'); // emit real-time event
        res.json({ message: 'Trainee removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getReportsSummary = async (req, res) => {
    try {
        const trainees = await User.find({ role: 'Trainee', trainerId: req.user._id });
        
        const totalTrainees = trainees.length;
        const averageScore = totalTrainees
            ? Math.round(trainees.reduce((sum, t) => sum + t.score, 0) / totalTrainees)
            : 0;

        const scores = trainees.map(t => t.score);
        const highPerformers = trainees.filter(t => t.score > 80).length;
        const averagePerformers = trainees.filter(t => t.score >= 50 && t.score <= 80).length;
        const lowPerformers = trainees.filter(t => t.score < 50).length;
        const topPerformers = [...trainees].sort((a, b) => b.score - a.score).slice(0, 4);

        const roleMap = {};
        trainees.forEach(t => {
            if (!roleMap[t.performanceRole]) roleMap[t.performanceRole] = { total: 0, count: 0 };
            roleMap[t.performanceRole].total += t.score;
            roleMap[t.performanceRole].count += 1;
        });

        const roleScores = Object.entries(roleMap).map(([role, value]) => ({
            role,
            average: Math.round(value.total / value.count),
            count: value.count
        }));

        res.json({
            totalTrainees,
            averageScore,
            highestScore: scores.length ? Math.max(...scores) : 0,
            lowestScore: scores.length ? Math.min(...scores) : 0,
            highPerformers,
            averagePerformers,
            lowPerformers,
            topPerformers,
            roleScores
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
