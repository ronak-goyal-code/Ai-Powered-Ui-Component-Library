import { z } from 'zod';

export const ElementSchema = z.object({
  type: z.enum([
    'heading',
    'text',
    'image',
    'avatar',
    'input',
    'textarea',
    'button',
    'card',
    'table',
    'badge',
    'modal'
  ]),
  content: z.string().optional(),
  props: z.record(z.any()).optional(),
  children: z.lazy(() => z.array(ElementSchema)).optional(),
});

export type UIElement = z.infer<typeof ElementSchema>;

export const ComponentSchema = z.object({
  componentName: z.string(),
  description: z.string(),
  elements: z.array(ElementSchema),
});

export type UIComponentSchema = z.infer<typeof ComponentSchema>;

export const GenerateRequestSchema = z.object({
  prompt: z.string().min(3),
});
