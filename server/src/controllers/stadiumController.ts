import { Request, Response } from 'express';
import { stadiumService, StadiumService } from '../services/stadiumService';
import { z } from 'zod';

const stadiumIdSchema = z.string().uuid('Invalid Stadium ID format');

const incidentCreateSchema = z.object({
  type: z.enum(['MEDICAL', 'SAFETY', 'SPILL', 'MAINTENANCE']),
  description: z.string().min(3, 'Description must be at least 3 characters').max(500, 'Description cannot exceed 500 characters'),
  zoneId: z.string().uuid('Invalid Zone ID format'),
});

const incidentResolveSchema = z.object({
  id: z.string().uuid('Invalid Incident ID format'),
});

export class StadiumController {
  constructor(private service: StadiumService = stadiumService) {}

  getHierarchy = async (_req: Request, res: Response) => {
    const data = await this.service.getHierarchy();
    return res.json({ success: true, data });
  };

  getStadiumData = async (req: Request, res: Response) => {
    const validation = stadiumIdSchema.safeParse(req.query.stadiumId);
    if (!validation.success) {
      return res.status(400).json({ success: false, message: validation.error.issues[0].message });
    }
    const data = await this.service.getStadiumContext(validation.data);
    return res.json({ success: true, data });
  };

  getDashboardData = async (req: Request, res: Response) => {
    const validation = stadiumIdSchema.safeParse(req.query.stadiumId);
    if (!validation.success) {
      return res.status(400).json({ success: false, message: validation.error.issues[0].message });
    }
    const data = await this.service.getDashboardTelemetry(validation.data);
    return res.json({ success: true, data });
  };

  createIncident = async (req: Request, res: Response) => {
    const validation = incidentCreateSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: validation.error.issues[0].message });
    }
    const { type, description, zoneId } = validation.data;
    const incident = await this.service.createIncident(type, description, zoneId);
    return res.status(201).json({
      success: true,
      message: 'Incident reported and dispatched successfully',
      data: incident,
    });
  };

  resolveIncident = async (req: Request, res: Response) => {
    const validation = incidentResolveSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: validation.error.issues[0].message });
    }
    const incident = await this.service.resolveIncident(validation.data.id);
    return res.json({
      success: true,
      message: 'Incident marked as resolved',
      data: incident,
    });
  };
}

export const stadiumController = new StadiumController();
