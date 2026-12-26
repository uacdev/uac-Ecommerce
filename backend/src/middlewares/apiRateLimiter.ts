import rateLimit from 'express-rate-limit';
import { RateLimitAudit } from '../models/RateLimitAudit';

const readPositiveInteger = (name: string, defaultValue: number): number => {
    const value = process.env[name];
    if (value === undefined || value.trim() === '') return defaultValue;

    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed <= 0) {
        throw new Error(`${name} must be a positive integer`);
    }

    return parsed;
};

export const createApiRateLimiter = () => {
    const windowMs = readPositiveInteger('API_RATE_LIMIT_WINDOW_MINUTES', 120) * 60 * 1000;
    const limit = readPositiveInteger('API_RATE_LIMIT_MAX_REQUESTS', 2);

    return rateLimit({
        windowMs,
        limit,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
        message: { success: false, message: 'Too many sign-in attempts. Try again later.' },
        handler: async (req, res, next, options) => {
            try {
                await RateLimitAudit.create({
                    ip: req.ip || 'unknown',
                    method: req.method,
                    path: req.path,
                    limit,
                    windowMs
                });
                res.status(options.statusCode).send(options.message);
            } catch (error) {
                console.error('Failed to write rate-limit audit event:', error);
                next(error);
            }
        }
    });
};
