// In production, prefer same-origin /api to work with Netlify proxy redirects.
// In development, keep localhost fallback for the local Express server.
export const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3001' : '');
