/**
 * Check Server Configuration
 * 
 * Verifies that all required environment variables are set
 */

import dotenv from 'dotenv';
import { existsSync } from 'fs';

console.log('🔍 Checking server configuration...\n');

// Check if .env file exists
if (!existsSync('.env')) {
    console.error('❌ .env file not found!');
    console.error('\nPlease create a .env file with the following variables:');
    console.error(`
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=travel_planner
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD_HERE

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d

CORS_ORIGIN=http://localhost:5173
    `);
    process.exit(1);
}

console.log('✅ .env file exists');
dotenv.config();

// Check required variables
const requiredVars = {
    'DB_PASSWORD': process.env.DB_PASSWORD,
    'JWT_SECRET': process.env.JWT_SECRET,
};

const missing = [];
const usingDefaults = [];

for (const [key, value] of Object.entries(requiredVars)) {
    if (!value) {
        missing.push(key);
    } else if (key === 'JWT_SECRET' && value === 'default_secret_change_in_production') {
        usingDefaults.push(key);
    }
}

if (missing.length > 0) {
    console.error(`\n❌ Missing required environment variables: ${missing.join(', ')}`);
    console.error('Please set these in your .env file');
    process.exit(1);
}

if (usingDefaults.length > 0) {
    console.warn(`\n⚠️  Using default values for: ${usingDefaults.join(', ')}`);
    console.warn('This is OK for development, but change in production');
}

// Check database connection
console.log('\n📊 Configuration:');
console.log(`  DB_HOST: ${process.env.DB_HOST || 'localhost'}`);
console.log(`  DB_PORT: ${process.env.DB_PORT || '5432'}`);
console.log(`  DB_NAME: ${process.env.DB_NAME || 'travel_planner'}`);
console.log(`  DB_USER: ${process.env.DB_USER || 'postgres'}`);
console.log(`  DB_PASSWORD: ${process.env.DB_PASSWORD ? '***' : 'NOT SET'}`);
console.log(`  JWT_SECRET: ${process.env.JWT_SECRET ? '***' : 'NOT SET'}`);
console.log(`  PORT: ${process.env.PORT || '3000'}`);

console.log('\n✅ Configuration looks good!');
console.log('You can start the server with: npm start');



