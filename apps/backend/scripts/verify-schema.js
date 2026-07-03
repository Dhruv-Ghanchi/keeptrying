/**
 * Verify Database Schema
 * 
 * Checks if all required columns exist in the database tables.
 * This helps diagnose schema mismatches.
 */

import dotenv from 'dotenv';
dotenv.config();

import { query } from '../config/database.js';

async function verifySchema() {
    try {
        console.log('Verifying database schema...\n');

        // Check users table columns
        console.log('Checking users table...');
        const userColumns = await query(`
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'users'
            ORDER BY ordinal_position
        `);

        console.log('\nUsers table columns:');
        const requiredUserColumns = ['id', 'email', 'password_hash', 'full_name', 'avatar_url', 'preferences', 'created_at'];
        const existingUserColumns = userColumns.rows.map(row => row.column_name);
        
        userColumns.rows.forEach(row => {
            const status = requiredUserColumns.includes(row.column_name) ? '✅' : '⚠️';
            console.log(`  ${status} ${row.column_name} (${row.data_type})`);
        });

        // Check for missing columns
        const missingColumns = requiredUserColumns.filter(col => !existingUserColumns.includes(col));
        if (missingColumns.length > 0) {
            console.log('\n❌ Missing required columns:', missingColumns.join(', '));
            console.log('\nRun: node add-user-columns.js to fix this issue.');
            process.exit(1);
        } else {
            console.log('\n✅ All required columns exist in users table');
        }

        // Check trips table
        console.log('\nChecking trips table...');
        const tripColumns = await query(`
            SELECT column_name
            FROM information_schema.columns
            WHERE table_name = 'trips'
            ORDER BY ordinal_position
        `);
        console.log(`✅ trips table exists with ${tripColumns.rows.length} columns`);

        // Check activities table
        console.log('\nChecking activities table...');
        const activityColumns = await query(`
            SELECT column_name
            FROM information_schema.columns
            WHERE table_name = 'activities'
            ORDER BY ordinal_position
        `);
        console.log(`✅ activities table exists with ${activityColumns.rows.length} columns`);

        console.log('\n✅ Schema verification complete!');
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error verifying schema:');
        console.error('Message:', error.message);
        console.error('Code:', error.code);
        
        if (error.code === '42P01') {
            console.error('\n⚠️  Tables do not exist. Run: node create-tables.js');
        } else if (error.code === '28P01' || error.code === 'ECONNREFUSED') {
            console.error('\n⚠️  Database connection failed. Check your .env file and PostgreSQL service.');
        }
        
        process.exit(1);
    }
}

verifySchema();



