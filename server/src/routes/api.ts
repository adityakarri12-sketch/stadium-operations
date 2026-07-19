import { Router, Request, Response, NextFunction } from 'express';
import { stadiumController } from '../controllers/stadiumController';
import { rateLimiter } from '../middleware/rateLimiter';

const router = Router();

// Wrap async handlers
const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) => 
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

// GET /api/hierarchy
router.get('/hierarchy', asyncHandler(stadiumController.getHierarchy));

// GET /api/stadium
router.get('/stadium', asyncHandler(stadiumController.getStadiumData));

// GET /api/dashboard
router.get('/dashboard', asyncHandler(stadiumController.getDashboardData));

// POST /api/incident
router.post('/incident', rateLimiter, asyncHandler(stadiumController.createIncident));

// POST /api/incident/resolve
router.post('/incident/resolve', rateLimiter, asyncHandler(stadiumController.resolveIncident));

export default router;
