import { randomUUID } from 'crypto';

export const createId = (prefix) => `${prefix}-${randomUUID()}`;
