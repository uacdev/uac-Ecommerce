import { Schema, model, InferSchemaType } from 'mongoose';

const rateLimitAuditSchema = new Schema(
    {
        ip: { type: String, required: true },
        method: { type: String, required: true },
        path: { type: String, required: true },
        limit: { type: Number, required: true },
        windowMs: { type: Number, required: true },
        occurredAt: { type: Date, default: Date.now }
    },
    { versionKey: false }
);

rateLimitAuditSchema.index({ occurredAt: -1 });

export type RateLimitAuditDoc = InferSchemaType<typeof rateLimitAuditSchema>;
export const RateLimitAudit = model('RateLimitAudit', rateLimitAuditSchema);
