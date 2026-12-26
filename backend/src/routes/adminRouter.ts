import { Router } from 'express';
import * as adminProfileController from '../controllers/adminProfileController';
import * as rateLimitAuditController from '../controllers/rateLimitAuditController';
import { requireAdmin } from '../middlewares/requireAdmin';

const router = Router();

router.use(requireAdmin);

router.get('/profile', adminProfileController.getProfile);
router.put('/profile', adminProfileController.upsertProfile);
router.get('/rate-limit-audit', rateLimitAuditController.getRateLimitAudit);

export default router;
