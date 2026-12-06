import { z } from 'zod';

export const StandardObjectSchema = z.record(z.string(), z.unknown());
