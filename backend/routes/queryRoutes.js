import express from 'express';
import { postQuery, getQueries } from '../controllers/queryController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(protect, getQueries)
    .post(protect, postQuery);

export default router;
