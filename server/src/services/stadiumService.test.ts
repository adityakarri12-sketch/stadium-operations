import { describe, it, expect, vi } from 'vitest';
import { StadiumService } from './stadiumService';

describe('StadiumService Business Logic Tests', () => {
  const mockRepo = {
    getHierarchy: vi.fn().mockResolvedValue([{ id: 'c-1', name: 'USA' }]),
    getStadiumById: vi.fn().mockResolvedValue({ id: 'st-1', name: 'MetLife', capacity: 80000 }),
    getZonesByStadium: vi.fn().mockResolvedValue([
      { id: 'z-1', name: 'North Stand', waitingTime: 10, facilities: [{ isOpen: true }], riskLevel: 'NORMAL', density: 'LOW' },
      { id: 'z-2', name: 'South Stand', waitingTime: 20, facilities: [{ isOpen: true }], riskLevel: 'SEVERE', density: 'CRITICAL' },
    ]),
    getAllZones: vi.fn(),
    countZones: vi.fn().mockResolvedValue(2),
    getEventsByStadium: vi.fn().mockResolvedValue([{ id: 'e-1', title: 'Match 1', time: new Date() }]),
    getAllEvents: vi.fn(),
    getOpenIncidentsByStadium: vi.fn().mockResolvedValue([{ id: 'i-1', type: 'MEDICAL', status: 'OPEN' }]),
    getAllOpenIncidents: vi.fn(),
    createIncident: vi.fn().mockResolvedValue({ id: 'i-new', type: 'SPILL', description: 'Clean up' }),
    resolveIncident: vi.fn().mockResolvedValue({ id: 'i-1', status: 'RESOLVED' }),
  } as any;

  const service = new StadiumService(mockRepo);

  it('calculates dashboard telemetry and KPIs accurately', async () => {
    const telemetry = await service.getDashboardTelemetry('st-1');
    expect(telemetry.stadiumName).toBe('MetLife');
    expect(telemetry.kpis.totalSpectators).toBe(62400); // 78% of 80000
    expect(telemetry.kpis.occupancyPercent).toBe(78);
    expect(telemetry.kpis.avgWaitTime).toBe(15); // (10+20)/2
    expect(telemetry.kpis.openFacilities).toBe(2);
    expect(telemetry.kpis.activeIncidents).toBe(2); // 1 open incident + 1 critical/severe zone
  });

  it('sanitizes description HTML on incident creation', async () => {
    await service.createIncident('SPILL', '<script>alert("xss")</script>Water spill', 'z-1');
    expect(mockRepo.createIncident).toHaveBeenCalledWith('SPILL', 'Water spill', 'z-1');
  });
});
