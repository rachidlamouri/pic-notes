import { z } from 'zod';

export const PictureIdSchema = z
  .string()
  .regex(/^\d{2}-\d{2}-\d{2}:\d{3}-\d{3}$/);
