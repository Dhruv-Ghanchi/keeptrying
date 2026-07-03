/**
 * Diagnostic Script for Signup Issues
 * 
 * This script checks common issues that prevent signup from working:
 * 1. Database connection
 * 2. Users table existence
 * 3. Table structure
 */

import dotenv from 'dotenv';
dotenv.config();

import { query, testConnection } from './config/database.js';

async function diagnose() {
    console.log('🔍 Diagnosing signup issues...\n');
    
    // 1. Test database connection
    console.log('1. Testing database connection...');
    try {
        const connected = await testConnection();
        if (connected) {
            console.log('   ✅ Database connection successful\n');
        } else {
            console.log('   ❌ Database connection failed\n');
            console.log('   💡 Check your .env file for DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD');
            process.exit(1);
        }
    } catch (error) {
        console.log('   ❌ Database connection error:', error.message);
        console.log('   💡 Make sure PostgreSQL is running and your .env file is configured correctly\n');
        process.exit(1);
    }
    
    // 2. Check if users table exists
    console.log('2. Checking if users table exists...');
    try {
        const result = await query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = 'users'
        `);
        
        if (result.rows.length === 0) {
            console.log('   ❌ Users table does NOT exist\n');
            console.log('   💡 Run: node create-tables.js\n');
            process.exit(1);
        } else {
            console.log('   ✅ Users table exists\n');
        }
    } catch (error) {
        console.log('   ❌ Error checking users table:', error.message);
        process.exit(1);
    }
    
    // 3. Check users table structure
    console.log('3. Checking users table structure...');
    try {
        const result = await query(`
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'users'
            ORDER BY ordinal_position
        `);
        
        const requiredColumns = ['id', 'email', 'password_hash', 'created_at'];
        const existingColumns = result.rows.map(row => row.column_name);
        
        console.log('   Columns found:', existingColumns.join(', '));
        
        const missingColumns = requiredColumns.filter(col => !existingColumns.includes(col));
        if (missingColumns.length > 0) {
            console.log('   ❌ Missing required columns:', missingColumns.join(', '));
            console.log('   💡 Run: node create-tables.js\n');
            process.exit(1);
        } else {
            console.log('   ✅ All required columns exist\n');
        }
    } catch (error) {
        console.log('   ❌ Error checking table structure:', error.message);
        process.exit(1);
    }
    
    // 4. Test a simple query
    console.log('4. Testing database query...');
    try {
        const result = await query('SELECT COUNT(*) as count FROM users');
        console.log('   ✅ Query successful. Current user count:', result.rows[0].count, '\n');
    } catch (error) {
        console.log('   ❌ Query failed:', error.message);
        console.log('   Error code:', error.code);
        if (error.code === '42P01') {
            console.log('   💡 This means the table doesn\'t exist. Run: node create-tables.js\n');
        }
        process.exit(1);
    }
    
    console.log('✅ All checks passed! Signup should work now.');
    console.log('💡 If signup still fails, check:');
    console.log('   - Server is running (node server.js)');
    console.log('   - Frontend can reach the API (check API_BASE_URL in frontend/src/config/api.js)');
    console.log('   - Email format is valid');
    console.log('   - Password is at least 6 characters\n');
    
    process.exit(0);
}

diagnose();




