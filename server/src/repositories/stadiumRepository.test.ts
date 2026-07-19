import { describe, it, expect, vi } from 'vitest';
import { StadiumRepository } from './stadiumRepository';

vi.mock('../utils/prisma', () => ({
  prisma: {
    country: {
      findMany: vi.fn().mockResolvedValue([
        { id: 'c-1', name: 'USA', cities: [{ id: 'city-1', name: 'NYC', stadiums: [{ id: 'st-1', name: 'MetLife' }] }] }
      ]),
    },
    stadium: {
      findUnique: vi.fn().mockResolvedValue({ id: 'st-1', name: 'MetLife Stadium', capacity: 82500 }),
    },
    zone: {
      findMany: vi.fn().mockResolvedValue([
        { id: 'z-1', name: 'North Stand', density: 'LOW', waitingTime: 5, facilities: [] }
      ]),
      count: vi.fn().mockResolvedValue(4),
    },
    event: {
      findMany: vi.fn().mockResolvedValue([
        { id: 'e-1', title: 'Kickoff', time: new Date() }
      ]),
    },
    incident: {
      findMany: vi.fn().mockResolvedValue([
        { id: 'inc-1', type: 'SPILL', description: 'Water spill', status: 'OPEN' }
      ]),
      create: vi.fn().mockImplementation((args) => Promise.resolve({ id: 'inc-new', ...args.data })),
      update: vi.fn().mockImplementation((args) => Promise.resolve({ id: args.where.id, status: args.data.status })),
    },
  },
}));

describe('StadiumRepository Unit Tests', () => {
  const repo = new StadiumRepository();

  it('fetches hierarchy correctly', async () => {
    const hierarchy = await repo.getHierarchy();
    expect(hierarchy).toHaveLength(1);
    expect(hierarchy[0].name).toBe('USA');
  });

  it('fetches stadium by id', async () => {
    const stadium = await repo.getStadiumById('st-1');
    expect(stadium?.name).toBe('MetLife Stadium');
  });

  it('fetches zones and events by stadium', async () => {
    const zones = await repo.getZonesByStadium('st-1');
    const events = await repo.getEventsByStadium('st-1');
    expect(zones).toHaveLength(1);
    expect(events).toHaveLength(1);
  });

  it('creates and resolves incident', async () => {
    const created = await repo.createIncident('SPILL', 'Liquid spill', 'z-1');
    expect(created.type).toBe('SPILL');

    const resolved = await repo.resolveIncident('inc-1');
    expect(resolved.status).toBe('RESOLVED');
  });
});
