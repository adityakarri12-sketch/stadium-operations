import { describe, it, expect, vi } from 'vitest';
import { StadiumController } from './stadiumController';
import { Request, Response } from 'express';

describe('StadiumController Unit Tests', () => {
  const mockService = {
    getHierarchy: vi.fn().mockResolvedValue([{ id: 'c-1', name: 'USA' }]),
    getStadiumContext: vi.fn().mockResolvedValue({ zones: [], events: [] }),
    getDashboardTelemetry: vi.fn().mockResolvedValue({ stadiumName: 'MetLife', kpis: {} }),
    createIncident: vi.fn().mockResolvedValue({ id: 'i-1', type: 'SPILL' }),
    resolveIncident: vi.fn().mockResolvedValue({ id: 'i-1', status: 'RESOLVED' }),
  } as any;

  const controller = new StadiumController(mockService);

  const mockRes = () => {
    const res = {} as Response;
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res;
  };

  it('handles getHierarchy successfully', async () => {
    const res = mockRes();
    await controller.getHierarchy({} as Request, res);
    expect(res.json).toHaveBeenCalledWith({ success: true, data: [{ id: 'c-1', name: 'USA' }] });
  });

  it('returns 400 for invalid stadiumId format', async () => {
    const req = { query: { stadiumId: 'invalid-uuid' } } as unknown as Request;
    const res = mockRes();
    await controller.getStadiumData(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });
});
