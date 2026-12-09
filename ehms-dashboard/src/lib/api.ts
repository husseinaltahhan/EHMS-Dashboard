// Backend REST API. Override with VITE_API_URL in a .env file if the backend runs elsewhere.
export const API_URL = import.meta.env.VITE_API_URL ?? `http://${window.location.hostname}:8000`
