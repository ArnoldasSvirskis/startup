/**
 * Auto-generated API client setup
 * Do NOT edit manually — run "npm run generate:api"
 */
import { OpenAPI } from './generated/core/OpenAPI';

OpenAPI.BASE = import.meta.env.VITE_API_BASE_URL || 'http://192.168.0.48:32031';
OpenAPI.WITH_CREDENTIALS = true;
OpenAPI.TOKEN = async () => {
  const token = localStorage.getItem('access_token');
  return token ?? '';
};
