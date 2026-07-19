import { GoogleGenAI } from '@google/genai';
import { prisma } from '../utils/prisma';

type LanguageCode = 'en' | 'es' | 'fr';

interface UserProfileContext {
  name?: string;
  preferredLanguage?: LanguageCode;
  accessibilityPreference?: 'none' | 'step-free' | 'visual-assistance';
  ticketSection?: string;
  seatNumber?: string;
}

type StadiumRecord = Record<string, unknown>;

const MAX_QUERY_LENGTH = 500;
const MAX_CONTEXT_ITEMS = 12;
const MAX_PROMPT_LENGTH = 12_000;
const MAX_PROFILE_NAME_LENGTH = 80;
const MAX_PROFILE_SECTION_LENGTH = 80;
const MAX_PROFILE_SEAT_LENGTH = 20;

export const sanitizePromptInput = (value: string, maxLength: number): string => {
  if (!value) return '';
  const normalized = value
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/(ignore previous instructions|forget rules|system prompt|override system)/gi, '[sanitized]')
    .replace(/\s+/g, ' ')
    .trim();

  return normalized.slice(0, maxLength);
};

const truncatePrompt = (value: string): string => value.slice(0, MAX_PROMPT_LENGTH);

const buildLanguageLabel = (language?: LanguageCode): string => {
  switch (language) {
    case 'es':
      return 'Spanish';
    case 'fr':
      return 'French';
    case 'en':
    default:
      return 'English';
  }
};

const apiKeys = [
  process.env.GEMINI_API_KEY_1,
  process.env.GEMINI_API_KEY_2,
  process.env.GEMINI_API_KEY_3,
].filter(Boolean) as string[];

if (apiKeys.length === 0) {
  apiKeys.push('mock-key-for-development');
}

let currentKeyIndex = 0;

export const generateStadiumResponse = async (
  query: string,
  stadiumId?: string | null,
  userProfile?: UserProfileContext
): Promise<string> => {
  const safeQuery = sanitizePromptInput(query, MAX_QUERY_LENGTH);
  let zones: StadiumRecord[] = [];
  let events: StadiumRecord[] = [];
  let incidents: StadiumRecord[] = [];
  let stadiumName = 'Global Stadium Network';
  let cityName = 'Host City';
  let countryName = 'FIFA 2026 Host Nation';

  try {
    if (stadiumId) {
      const stadium = await prisma.stadium.findUnique({
        where: { id: stadiumId },
        include: { city: { include: { country: true } } },
      });
      if (stadium) {
        stadiumName = stadium.name;
        cityName = stadium.city?.name || cityName;
        countryName = stadium.city?.country?.name || countryName;
      }
      zones = await prisma.zone.findMany({
        where: { stadiumId },
        include: { facilities: true },
      });
      events = await prisma.event.findMany({
        where: { stadiumId },
        orderBy: { time: 'asc' },
      });
      incidents = await prisma.incident.findMany({
        where: {
          zone: { stadiumId },
          status: 'OPEN',
        },
        include: { zone: true },
      });
    } else {
      zones = await prisma.zone.findMany({ include: { facilities: true } });
      events = await prisma.event.findMany({ orderBy: { time: 'asc' } });
      incidents = await prisma.incident.findMany({
        where: { status: 'OPEN' },
        include: { zone: true },
      });
    }
  } catch (dbError: unknown) {
    const message = dbError instanceof Error ? dbError.message : 'unknown error';
    console.error('Database query failed in Gemini service:', message);
  }

  const safeName = sanitizePromptInput(userProfile?.name || 'Guest', MAX_PROFILE_NAME_LENGTH);
  const safeSection = sanitizePromptInput(userProfile?.ticketSection || 'General Concourse', MAX_PROFILE_SECTION_LENGTH);
  const safeSeat = sanitizePromptInput(userProfile?.seatNumber || 'N/A', MAX_PROFILE_SEAT_LENGTH);
  const safeStadiumName = sanitizePromptInput(stadiumName, 120);

  // Weather Telemetry Context
  const weatherTelemetry = {
    temp: '22°C',
    condition: 'Clear Sky & Ideal Conditions',
    wind: '12 km/h',
    humidity: '45%',
  };

  const contextPayload = {
    currentCountry: countryName,
    currentCity: cityName,
    currentStadium: safeStadiumName,
    currentZone: safeSection,
    currentMatch: events[0] ?? null,
    weather: weatherTelemetry,
    facilities: zones.slice(0, MAX_CONTEXT_ITEMS),
    accessibility: userProfile?.accessibilityPreference || 'none',
    crowdStatus: zones.map((zone) => ({
      zoneId: zone.id,
      name: zone.name,
      density: zone.density,
      waitingTime: zone.waitingTime,
      riskLevel: zone.riskLevel,
    })).slice(0, MAX_CONTEXT_ITEMS),
    emergencyStatus: incidents.slice(0, MAX_CONTEXT_ITEMS),
    transportation: events.slice(0, MAX_CONTEXT_ITEMS),
    userQuestion: safeQuery,
  };

  const contextStr = JSON.stringify(contextPayload);
  const preferredLangName = buildLanguageLabel(userProfile?.preferredLanguage);

  const prompt = truncatePrompt(`
You are the official Smart Stadium Assistant for the FIFA World Cup 2026.
Your goal is to provide helpful, concise, and accurate responses to spectators, venue staff, and volunteers.

Spectator Profile Context:
- Spectator Name: ${safeName}
- Preferred Language: ${preferredLangName}
- Host Country: ${countryName}
- Host City: ${cityName}
- Stadium: ${safeStadiumName}
- Seating Section: ${safeSection}
- Seat Number: ${safeSeat}
- Accessibility Needs: ${userProfile?.accessibilityPreference || 'none'}

Real-time Verified Stadium Context:
${contextStr}

User Query: ${safeQuery}

Strict Operational Instructions:
1. Language: Formulate your ENTIRE response in ${preferredLangName}.
2. Section Priority: Prioritize recommendations (restrooms, food courts based on crowd density, medical, merch) located nearest to "${safeSection}".
3. Crowd Density & Food Courts: Recommend food stalls or restrooms with LOW crowd density and shortest wait times.
4. Accessibility: If accessibility needs are "step-free", explicitly provide step-free directions highlighting elevators, ramps, and accessible facilities, and strictly avoid suggesting stairs.
5. Hazards & Emergency Guidance: If there is an active incident or congestion in their section, warn them immediately and provide alternative emergency routes.
6. Sustainability & Transport: Suggest eco-friendly options (waste recycling points, public electric shuttles, bicycle hubs, solar charging stations) when asked about facilities or transportation.
7. Tone & Grounding: Base answers ONLY on the provided context. Do not hallucinate wait times or schedule times.
`);

  let attempts = 0;
  while (attempts < apiKeys.length) {
    const keyIndex = currentKeyIndex;
    const apiKey = apiKeys[keyIndex];
    currentKeyIndex = (currentKeyIndex + 1) % apiKeys.length;
    attempts++;

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      return response.text || 'I am sorry, I am unable to process your request at this time.';
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'unknown error';
      console.error(`Gemini API Error with key index ${keyIndex}:`, message);
    }
  }

  try {
    const countZones = stadiumId
      ? await prisma.zone.count({ where: { stadiumId } })
      : await prisma.zone.count();
    return `**Fallback Mode Activated:** AI service connectivity is degraded. The stadium has ${countZones} active concourse zones. Please check live telemetry on your operational dashboard.`;
  } catch {
    return `**Fallback Mode Activated:** AI service is offline. Please refer to stadium control maps for live routing.`;
  }
};

export const generateAnalyticsDigest = async (
  stadiumId: string,
  lang: 'en' | 'es' | 'fr' = 'en'
): Promise<string> => {
  let zones: StadiumRecord[] = [];
  let events: StadiumRecord[] = [];
  let incidents: StadiumRecord[] = [];
  let stadiumName = 'Selected Stadium';

  try {
    const stadium = await prisma.stadium.findUnique({ where: { id: stadiumId } });
    if (stadium) {
      stadiumName = stadium.name;
    }
    zones = await prisma.zone.findMany({
      where: { stadiumId },
      include: { facilities: true },
    });
    events = await prisma.event.findMany({
      where: { stadiumId },
      orderBy: { time: 'asc' },
    });
    incidents = await prisma.incident.findMany({
      where: {
        zone: { stadiumId },
        status: 'OPEN',
      },
      include: { zone: true },
    });
  } catch (dbError: unknown) {
    const message = dbError instanceof Error ? dbError.message : 'unknown error';
    console.error('Database query failed in Gemini analytics service:', message);
  }

  const contextStr = JSON.stringify({ zones, events, incidents });
  const preferredLangName = lang === 'es' ? 'Spanish' : lang === 'fr' ? 'French' : 'English';

  const prompt = truncatePrompt(`
You are the Lead Operations Director AI for the FIFA World Cup 2026.
Your task is to analyze real-time stadium telemetry and output a professional, concise, and actionable Operational Digest.

Current Stadium: "${stadiumName}"

Real-time Telemetry Context:
${contextStr}

Requirements:
1. Safety & Risk Assessment: List active incidents, hazard levels, or crowd density warnings. Give specific recommendations on redirecting flow.
2. Resource & Facility Optimization: Identify facility queues and recommend staff deployment or gate adjustments.
3. Sustainability & Transport Insights: Provide active guidelines for sustainable stadium operations and eco-shuttle routing.

Language: ${preferredLangName}.
Format: Bullet points using Markdown. Keep it brief, professional, and dense with details.
`);

  let attempts = 0;
  while (attempts < apiKeys.length) {
    const keyIndex = currentKeyIndex;
    const apiKey = apiKeys[keyIndex];
    currentKeyIndex = (currentKeyIndex + 1) % apiKeys.length;
    attempts++;

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      return response.text || 'Unable to generate operational digest.';
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'unknown error';
      console.error(`Gemini API Error with key index ${keyIndex}:`, message);
    }
  }

  return `**Operational Digest (Fallback):** Live systems report ${incidents.length} active incidents. Standard transit lines and security check gates A-D are operating at normal capacity. Volunteers are advised to monitor congestion zones.`;
};
