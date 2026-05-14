import { Router } from 'express';
import { getDashboard, listScorecards, rebuildRankings, storeCriterion } from '../controllers/dashboardController.js';

const router = Router();

router.get('/', getDashboard);
router.get('/scorecards', listScorecards);
router.post('/criteria', storeCriterion);
router.post('/rankings/recalculate', rebuildRankings);

export default router;
