import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { GroqService } from '../services/llm/groq.service';
import { ReactGenerator } from '../services/generator/reactGenerator';
import { GenerateRequestSchema } from '../models/schemas';

const prisma = new PrismaClient();

export class ComponentController {
  public static async generate(req: Request, res: Response): Promise<void> {
    try {
      const parsed = GenerateRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid request format', details: parsed.error });
        return;
      }

      const { prompt } = parsed.data;

      // 1. Generate Schema via LLM
      const schema = await GroqService.generateComponentSchema(prompt);

      // 2. Generate React Code
      const code = ReactGenerator.generate(schema);

      // 3. Save to DB
      const component = await prisma.component.create({
        data: {
          name: schema.componentName,
          description: schema.description,
          schema: schema as any,
          generatedCode: code,
        }
      });

      res.status(201).json(component);
    } catch (error: any) {
      console.error('Generate Error:', error);
      res.status(500).json({ error: 'Failed to generate component', details: error.message });
    }
  }

  public static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const components = await prisma.component.findMany({
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, description: true, createdAt: true }
      });
      res.json(components);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch components' });
    }
  }

  public static async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const component = await prisma.component.findUnique({ where: { id } });
      if (!component) {
        res.status(404).json({ error: 'Component not found' });
        return;
      }
      res.json(component);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch component' });
    }
  }

  public static async create(req: Request, res: Response): Promise<void> {
    try {
      // Manual save override if needed
      const component = await prisma.component.create({
        data: req.body
      });
      res.status(201).json(component);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to create component' });
    }
  }

  public static async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await prisma.component.delete({ where: { id } });
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to delete component' });
    }
  }
}
