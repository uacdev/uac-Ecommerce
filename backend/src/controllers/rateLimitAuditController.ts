import { Request, Response } from 'express';
import { RateLimitAudit } from '../models/RateLimitAudit';

export const getRateLimitAudit = async (_req: Request, res: Response) => {
    try {
        const events = await RateLimitAudit.find()
            .sort({ occurredAt: -1 })
            .limit(100)
            .lean();
        res.json({ success: true, data: events });
    } catch (error) {
        console.error('Error fetching rate-limit audit log:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch rate-limit audit log' });
    }
};
