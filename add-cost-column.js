/**
 * Migration Script: Add cost column to activities table
 * 
 * This script adds the cost column to an existing activities table.
 * Run this if your database already has the activities table without the cost column.
 */

import dotenv from 'dotenv';
dotenv.config();

import { query } from './config/database.js';

async function addCostColumn() {
    try {
        console.log('Adding cost column to activities table...\n');

        // Check if column already exists
        const checkColumn = await query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'activities' 
            AND column_name = 'cost'
        `);

        if (checkColumn.rows.length > 0) {
            console.log('✅ Cost column already exists in activities table');
            process.exit(0);
        }

        // Add cost column
        await query(`
            ALTER TABLE activities 
            ADD COLUMN cost DECIMAL(10, 2) DEFAULT 0.00
        `);

        // Add constraint to ensure cost is non-negative
        await query(`
            ALTER TABLE activities 
            ADD CONSTRAINT chk_activities_cost 
            CHECK (cost >= 0)
        `);

        console.log('✅ Cost column added successfully to activities table');
        console.log('✅ Constraint added to ensure cost >= 0');
        
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error adding cost column:');
        console.error('Message:', error.message);
        console.error('Code:', error.code);
        if (error.stack) {
            console.error('Stack:', error.stack);
        }
        process.exit(1);
    }
}

addCostColumn();

