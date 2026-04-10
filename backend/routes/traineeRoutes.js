import express from 'express';
import {
    getTrainees,
    getMyProfile,
    updateScore,
    deleteTrainee,
    getReportsSummary
} from '../controllers/traineeController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Must be before /:id routes
router.get('/trainees/me', protect, getMyProfile);

router.route('/trainees')
    .get(protect, getTrainees);

router.post('/trainees/:id/score', protect, updateScore);
router.delete('/trainees/:id', protect, deleteTrainee);

router.get('/reports/summary', protect, getReportsSummary);

export default router;
