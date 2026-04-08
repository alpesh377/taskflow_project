import * as z from 'zod';

export const taskSchema = z.object({
  title: z.string().min(1, 'Task title is required').max(100, 'Title is too long'),
  description: z.string().optional(),
});

export type TaskFormData = z.infer<typeof taskSchema>;
