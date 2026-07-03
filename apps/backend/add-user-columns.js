/**
 * Migration Script: Add missing columns to users table
 * 
 * Adds: full_name, avatar_url, preferences
 * Run this if your users table exists but is missing these columns.
 */

import dotenv from 'dotenv';
dotenv.config();

import { query } from './config/database.js';

async function addUserColumns() {
    try {
        console.log('Adding missing columns to users table...\n');

        // Check if columns already exist
        const checkColumns = await query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'users' 
            AND column_name IN ('full_name', 'avatar_url', 'preferences')
        `);

        const existingColumns = checkColumns.rows.map(row => row.column_name);
        const columnsToAdd = ['full_name', 'avatar_url', 'preferences'].filter(
            col => !existingColumns.includes(col)
        );

        if (columnsToAdd.length === 0) {
            console.log('✅ All columns already exist in users table');
            process.exit(0);
        }

        console.log('Columns to add:', columnsToAdd.join(', '));
        console.log('');

        // Add full_name column
        if (columnsToAdd.includes('full_name')) {
            console.log('Adding full_name column...');
            await query(`
                ALTER TABLE users 
                ADD COLUMN full_name VARCHAR(255)
            `);
            console.log('✅ full_name column added');
        }

        // Add avatar_url column
        if (columnsToAdd.includes('avatar_url')) {
            console.log('Adding avatar_url column...');
            await query(`
                ALTER TABLE users 
                ADD COLUMN avatar_url TEXT
            `);
            console.log('✅ avatar_url column added');
        }

        // Add preferences column
        if (columnsToAdd.includes('preferences')) {
            console.log('Adding preferences column...');
            await query(`
                ALTER TABLE users 
                ADD COLUMN preferences JSONB
            `);
            console.log('✅ preferences column added');
        }

        console.log('\n✅ All missing columns added successfully!');
        console.log('   You can now try signup/login again.\n');
        
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error adding columns:');
        console.error('Message:', error.message);
        console.error('Code:', error.code);
        if (error.stack) {
            console.error('Stack:', error.stack);
        }
        process.exit(1);
    }
}

addUserColumns();




