import axios from 'axios';

// Same-origin in dev thanks to the `/api` proxy in vite.config.ts.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/',
});
