import { SERVER_CONFIG } from '../utils/constants';

/** Return the selected runtime environment, defaulting to development. */
export function getNodeEnvironment(): 'development' | 'production' | 'test' {
  const environment = process.env.NODE_ENV;
  return environment === 'production' || environment === 'test'
    ? environment
    : 'development';
}

/** Return the configured HTTP port, defaulting to the application port. */
export function getServerPort(): number {
  return Number.parseInt(
    process.env.PORT || String(SERVER_CONFIG.DEFAULT_PORT),
    10,
  );
}
