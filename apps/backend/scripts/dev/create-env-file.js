/**
 * Create .env file if it doesn't exist
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.join(__dirname, '.env');

// Check if .env already exists
if (fs.existsSync(envPath)) {
    console.log('✅ .env file already exists');
    console.log('📝 Current .env file location:', envPath);
    process.exit(0);
}

// Create .env file with default values
const envContent = `PORT=3000
NODE_ENV=development

# Database Configuration
# IMPORTANT: Replace 'postgres' with your actual PostgreSQL password!
DB_HOST=localhost
DB_PORT=5432
DB_NAME=travel_planner
DB_USER=postgres
DB_PASSWORD=postgres

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:5173
`;

try {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ .env file created successfully!');
    console.log('📝 Location:', envPath);
    console.log('');
    console.log('⚠️  IMPORTANT:');
    console.log('   1. Edit .env file and set your PostgreSQL password');
    console.log('   2. Replace DB_PASSWORD=postgres with your actual password');
    console.log('   3. Then run: node server.js');
    console.log('');
} catch (error) {
    console.error('❌ Error creating .env file:', error.message);
    process.exit(1);
}




