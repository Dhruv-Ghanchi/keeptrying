/**
 * Test if server can start without errors
 */

import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import config from './config/config.js';
import { testConnection } from './config/database.js';

console.log('🔍 Testing server startup...\n');

// Check configuration
console.log('Configuration:');
console.log('  PORT:', config.port);
console.log('  NODE_ENV:', config.nodeEnv);
console.log('  DB_HOST:', config.database.host);
console.log('  DB_PORT:', config.database.port);
console.log('  DB_NAME:', config.database.name);
console.log('  DB_USER:', config.database.user);
console.log('  DB_PASSWORD:', config.database.password ? '***' : 'NOT SET');
console.log('  JWT_SECRET:', config.jwt.secret ? 'SET' : 'NOT SET');
console.log('');

// Test database connection
console.log('Testing database connection...');
try {
    const connected = await testConnection();
    if (connected) {
        console.log('✅ Database connection successful\n');
    } else {
        console.log('❌ Database connection failed\n');
    }
} catch (error) {
    console.log('❌ Database connection error:', error.message);
    console.log('   Error code:', error.code);
    console.log('');
}

// Try to start server (but don't keep it running)
console.log('Testing if server can start on port', config.port, '...');
const server = app.listen(config.port, () => {
    console.log('✅ Server can start successfully!');
    console.log('   Server is running on port', config.port);
    console.log('');
    console.log('Now you can start the server with: node server.js');
    console.log('');
    
    // Close server immediately
    server.close(() => {
        console.log('Test server closed.');
        process.exit(0);
    });
});

// Handle errors
server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.log('❌ Port', config.port, 'is already in use!');
        console.log('   Another server might be running, or change PORT in .env');
    } else {
        console.log('❌ Server error:', error.message);
    }
    process.exit(1);
});

// Timeout after 5 seconds
setTimeout(() => {
    console.log('⚠️  Server test timed out');
    server.close();
    process.exit(1);
}, 5000);




