import jwt from 'jsonwebtoken';
import jwksClient from 'jwks-rsa';
import { AppError } from './errorHandler.js';

// Setup JWKS Client for Keycloak
const client = jwksClient({
  jwksUri: process.env.KEYCLOAK_JWKS_URI || 'http://globetrotter-keycloak:8080/realms/globetrotter/protocol/openid-connect/certs',
  cache: true,
  rateLimit: true,
  jwksRequestsPerMinute: 10
});

function getKey(header, callback) {
  client.getSigningKey(header.kid, function(err, key) {
    if (err) {
      console.error("JWKS Key Fetch Error:", err);
      return callback(err, null);
    }
    const signingKey = key.getPublicKey();
    callback(null, signingKey);
  });
}

export const keycloakAuthenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return next(new AppError('Authentication token required', 401));
        }

        const token = authHeader.substring(7);

        // Verify token against Keycloak JWKS
        jwt.verify(token, getKey, {
            algorithms: ['RS256']
        }, (err, decoded) => {
            if (err) {
                console.error(JSON.stringify({
                    requestId: req.requestId || 'unknown',
                    event: 'AUTH FAILURE',
                    reason: 'JWT Verify Error',
                    message: err.message
                }));
                return next(new AppError('Invalid or expired authentication token', 401));
            }

            console.log(JSON.stringify({
                requestId: req.requestId || 'unknown',
                event: 'AUTH SUCCESS',
                userId: decoded.sub
            }));

            // Map Keycloak 'sub' to internal user ID 
            req.user = {
                id: decoded.sub, 
                userId: decoded.sub,
                keycloak_id: decoded.sub,
                email: decoded.email,
                name: decoded.name || decoded.preferred_username,
                roles: decoded.realm_access?.roles || []
            };

            next();
        });
    } catch (error) {
        console.error(JSON.stringify({
            requestId: req.requestId || 'unknown',
            event: 'AUTH FAILURE',
            reason: 'Authentication processing failed',
            message: error.message
        }));
        next(new AppError('Authentication processing failed', 500));
    }
};

export const optionalKeycloakAuth = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.substring(7);
            jwt.verify(token, getKey, {
                algorithms: ['RS256']
            }, (err, decoded) => {
                if (!err && decoded) {
                    req.user = {
                        id: decoded.sub,
                        userId: decoded.sub,
                        keycloak_id: decoded.sub,
                        email: decoded.email,
                        name: decoded.name || decoded.preferred_username,
                        roles: decoded.realm_access?.roles || []
                    };
                }
                next();
            });
        } else {
            next();
        }
    } catch (error) {
        next();
    }
};

// Role Guard: requireUser
export const requireUser = (req, res, next) => {
    // If the user is authenticated via Keycloak, they are inherently a 'user'. 
    // We no longer strictly require the explicit 'user' role mapping from Keycloak admin.
    if (req.user) {
        return next();
    }
    console.warn(JSON.stringify({
        requestId: req.requestId || 'unknown',
        event: 'AUTHZ FAILURE',
        userId: req.user ? req.user.id : 'anonymous',
        requiredRole: 'authenticated',
        path: req.originalUrl || req.path
    }));
    return res.status(403).json({ success: false, error: 'Forbidden: Authentication required' });
};

// Role Guard: requireAdmin
export const requireAdmin = (req, res, next) => {
    if (req.user && req.user.roles && req.user.roles.includes('admin')) {
        return next();
    }
    console.warn(JSON.stringify({
        requestId: req.requestId || 'unknown',
        event: 'AUTHZ FAILURE',
        userId: req.user ? req.user.id : 'anonymous',
        requiredRole: 'admin',
        path: req.originalUrl || req.path
    }));
    return res.status(403).json({ success: false, error: 'Forbidden: Admin role required' });
};
