/**
 * Authentication Middleware
 * 
 * Re-exports Keycloak JWKS middleware to ensure all existing routes
 * using `authenticate` automatically enforce Keycloak validation.
 */

import { keycloakAuthenticate, optionalKeycloakAuth, requireUser, requireAdmin } from './keycloakAuth.js';

export const authenticate = keycloakAuthenticate;
export const optionalAuth = optionalKeycloakAuth;
export { requireUser, requireAdmin };
