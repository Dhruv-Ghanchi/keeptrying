import crypto from 'crypto';

/**
 * Structured request logging middleware
 * Logs basic information about the request and response in JSON format.
 */
export const requestLogger = (req, res, next) => {
    // Ensure every request has a requestId
    req.requestId = req.headers['x-request-id'] || crypto.randomUUID();
    
    // Add requestId to response headers for trace continuity
    res.setHeader('x-request-id', req.requestId);

    const startTime = Date.now();

    // Hook into response finish event to log the completed request
    res.on('finish', () => {
        const durationMs = Date.now() - startTime;
        const logData = {
            requestId: req.requestId,
            userId: req.user ? req.user.id : 'anonymous',
            route: req.originalUrl || req.path,
            method: req.method,
            status: res.statusCode,
            durationMs: durationMs
        };
        
        console.log(JSON.stringify(logData));
    });

    next();
};
