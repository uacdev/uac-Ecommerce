import rateLimit from 'express-rate-limit';

const readPositiveInteger = (name: string, defaultValue: number): number => {
    const value = process.env[name];
    if (value === undefined || value.trim() === '') return defaultValue;

    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed <= 0) {
        throw new Error(`${name} must be a positive integer`);
    }

    return parsed;
};

export const createApiRateLimiter = () => rateLimit({
    windowMs: readPositiveInteger('API_RATE_LIMIT_WINDOW_MINUTES', 120) * 60 * 1000,
    limit: readPositiveInteger('API_RATE_LIMIT_MAX_REQUESTS', 2),
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message: 'Too many API requests. Try again later.' }
});
