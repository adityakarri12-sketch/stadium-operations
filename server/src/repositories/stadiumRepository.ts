import { prisma } from '../utils/prisma';

export class StadiumRepository {
  async getHierarchy() {
    return prisma.country.findMany({
      include: {
        cities: {
          include: {
            stadiums: true,
          },
        },
      },
    });
  }

  async getStadiumById(stadiumId: string) {
    return prisma.stadium.findUnique({
      where: { id: stadiumId },
      include: {
        city: {
          include: {
            country: true,
          },
        },
      },
    });
  }

  async getZonesByStadium(stadiumId: string) {
    return prisma.zone.findMany({
      where: { stadiumId },
      include: { facilities: true },
    });
  }

  async getAllZones() {
    return prisma.zone.findMany({
      include: { facilities: true },
    });
  }

  async countZones(stadiumId?: string | null) {
    if (stadiumId) {
      return prisma.zone.count({ where: { stadiumId } });
    }
    return prisma.zone.count();
  }

  async getEventsByStadium(stadiumId: string) {
    return prisma.event.findMany({
      where: { stadiumId },
      orderBy: { time: 'asc' },
    });
  }

  async getAllEvents() {
    return prisma.event.findMany({
      orderBy: { time: 'asc' },
    });
  }

  async getOpenIncidentsByStadium(stadiumId: string) {
    return prisma.incident.findMany({
      where: {
        zone: { stadiumId },
        status: 'OPEN',
      },
      include: { zone: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAllOpenIncidents() {
    return prisma.incident.findMany({
      where: { status: 'OPEN' },
      include: { zone: true },
    });
  }

  async createIncident(type: string, description: string, zoneId: string) {
    return prisma.incident.create({
      data: {
        type,
        description,
        zoneId,
        status: 'OPEN',
      },
      include: {
        zone: true,
      },
    });
  }

  async resolveIncident(id: string) {
    return prisma.incident.update({
      where: { id },
      data: { status: 'RESOLVED' },
    });
  }
}

export const stadiumRepository = new StadiumRepository();
