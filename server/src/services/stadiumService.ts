import { stadiumRepository, StadiumRepository } from '../repositories/stadiumRepository';

export interface DashboardKPIs {
  totalSpectators: number;
  occupancyPercent: number;
  activeIncidents: number;
  openFacilities: number;
  avgWaitTime: number;
}

export class StadiumService {
  constructor(private repo: StadiumRepository = stadiumRepository) {}

  async getHierarchy() {
    return this.repo.getHierarchy();
  }

  async getStadiumContext(stadiumId: string) {
    const zones = await this.repo.getZonesByStadium(stadiumId);
    const events = await this.repo.getEventsByStadium(stadiumId);
    return { zones, events };
  }

  async getDashboardTelemetry(stadiumId: string) {
    const stadium = await this.repo.getStadiumById(stadiumId);
    const zones = await this.repo.getZonesByStadium(stadiumId);
    const events = await this.repo.getEventsByStadium(stadiumId);
    const incidents = await this.repo.getOpenIncidentsByStadium(stadiumId);

    const maxCapacity = stadium?.capacity || 60000;
    const occupancyPercent = 78; // Deterministic standard baseline occupancy
    const totalSpectators = Math.floor((maxCapacity * occupancyPercent) / 100);

    const criticalZonesCount = zones.filter((z) => z.riskLevel === 'SEVERE' || z.density === 'CRITICAL').length;
    const activeIncidents = incidents.length + criticalZonesCount;

    const openFacilities = zones.reduce((acc, z) => acc + z.facilities.filter((f) => f.isOpen).length, 0);
    const totalWait = zones.reduce((acc, z) => acc + z.waitingTime, 0);
    const avgWaitTime = zones.length > 0 ? Math.floor(totalWait / zones.length) : 0;

    const kpis: DashboardKPIs = {
      totalSpectators,
      occupancyPercent,
      activeIncidents,
      openFacilities,
      avgWaitTime,
    };

    return {
      stadiumName: stadium?.name || 'Selected Stadium',
      zones,
      events,
      incidents,
      kpis,
    };
  }

  async createIncident(type: string, description: string, zoneId: string) {
    const sanitizedDescription = description
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<[^>]*>/g, '')
      .trim();
    return this.repo.createIncident(type, sanitizedDescription, zoneId);
  }

  async resolveIncident(id: string) {
    return this.repo.resolveIncident(id);
  }
}

export const stadiumService = new StadiumService();
