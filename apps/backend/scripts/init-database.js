/**
 * Database Initialization Script
 * 
 * This script ensures your database is properly set up:
 * 1. Checks if tables exist
 * 2. Creates tables if they don't exist
 * 3. Adds missing columns if tables exist but are incomplete
 * 
 * Run this script once before starting the server, or whenever
 * you encounter database schema errors.
 */

import dotenv from 'dotenv';
dotenv.config();

import { query } from '../config/database.js';

async function initDatabase() {
    try {
        console.log('🔧 Database Initialization Script\n');
        console.log('This script will ensure your database schema is correct.\n');

        // Step 1: Check if users table exists
        const tablesCheck = await query(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
            AND table_name IN ('users', 'trips', 'activities')
        `);

        const existingTables = tablesCheck.rows.map(row => row.table_name);
        const requiredTables = ['users', 'trips', 'activities'];
        const missingTables = requiredTables.filter(table => !existingTables.includes(table));

        if (missingTables.length > 0) {
            console.log('⚠️  Some tables are missing:', missingTables.join(', '));
            console.log('📝 Creating all tables from scratch...\n');
            await createAllTables();
            console.log('\n✅ Database initialization complete!');
            process.exit(0);
        }

        console.log('✅ All tables exist');
        console.log('📝 Checking for missing columns...\n');

        // Step 2: Check users table columns
        const userColumnsCheck = await query(`
            SELECT column_name
            FROM information_schema.columns
            WHERE table_name = 'users'
            AND column_name IN ('full_name', 'avatar_url', 'preferences')
        `);

        const existingUserColumns = userColumnsCheck.rows.map(row => row.column_name);
        const requiredUserColumns = ['full_name', 'avatar_url', 'preferences'];
        const missingUserColumns = requiredUserColumns.filter(col => !existingUserColumns.includes(col));

        if (missingUserColumns.length > 0) {
            console.log('⚠️  Users table is missing columns:', missingUserColumns.join(', '));
            console.log('📝 Adding missing columns...\n');
            await addMissingUserColumns(missingUserColumns);
            console.log('\n✅ Missing columns added successfully!');
        } else {
            console.log('✅ Users table has all required columns');
        }

        console.log('\n✅ Database schema is up to date!');
        console.log('✅ You can now start the server safely.\n');
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error during database initialization:');
        console.error('Message:', error.message);
        console.error('Code:', error.code);

        if (error.code === '28P01' || error.code === 'ECONNREFUSED') {
            console.error('\n⚠️  Database connection failed.');
            console.error('Please check:');
            console.error('  1. PostgreSQL service is running');
            console.error('  2. Database credentials in .env file are correct');
            console.error('  3. Database "travel_planner" exists');
        } else if (error.code === '3D000') {
            console.error('\n⚠️  Database "travel_planner" does not exist.');
            console.error('Please create it first:');
            console.error('  createdb -U postgres travel_planner');
        }

        process.exit(1);
    }
}

async function createAllTables() {
    // Drop tables if they exist (in reverse order of dependencies)
    await query('DROP TABLE IF EXISTS activities CASCADE');
    await query('DROP TABLE IF EXISTS trips CASCADE');
    await query('DROP TABLE IF EXISTS users CASCADE');

    // Create users table
    console.log('Creating users table...');
    await query(`
        CREATE TABLE users (
            id SERIAL PRIMARY KEY,
            email VARCHAR(255) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            full_name VARCHAR(255),
            avatar_url TEXT,
            preferences JSONB,
            created_at TIMESTAMP NOT NULL DEFAULT NOW()
        )
    `);
    await query('CREATE INDEX idx_users_email ON users(email)');
    console.log('✅ users table created');

    // Create trips table
    console.log('Creating trips table...');
    await query(`
        CREATE TABLE trips (
            id SERIAL PRIMARY KEY,
            user_id VARCHAR(255) NOT NULL,
            title VARCHAR(255) NOT NULL,
            destination VARCHAR(255) NOT NULL,
            start_date DATE NOT NULL,
            end_date DATE NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
            CONSTRAINT chk_trips_dates 
                CHECK (end_date >= start_date),
            CONSTRAINT chk_trips_title_length 
                CHECK (LENGTH(TRIM(title)) > 0 AND LENGTH(title) <= 255),
            CONSTRAINT chk_trips_destination_length 
                CHECK (LENGTH(TRIM(destination)) > 0 AND LENGTH(destination) <= 255)
        )
    `);
    await query('CREATE INDEX idx_trips_user_id ON trips(user_id)');
    await query('CREATE INDEX idx_trips_start_date ON trips(start_date)');
    await query('CREATE INDEX idx_trips_end_date ON trips(end_date)');
    console.log('✅ trips table created');

    // Create activities table
    console.log('Creating activities table...');
    await query(`
        CREATE TABLE activities (
            id SERIAL PRIMARY KEY,
            trip_id INTEGER NOT NULL,
            date DATE NOT NULL,
            time TIME NOT NULL,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            cost DECIMAL(10, 2) DEFAULT 0.00,
            created_at TIMESTAMP NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
            CONSTRAINT fk_activities_trip 
                FOREIGN KEY (trip_id) 
                REFERENCES trips(id) 
                ON DELETE CASCADE,
            CONSTRAINT chk_activities_title_length 
                CHECK (LENGTH(TRIM(title)) > 0 AND LENGTH(title) <= 255),
            CONSTRAINT chk_activities_description_length 
                CHECK (description IS NULL OR LENGTH(description) <= 2000),
            CONSTRAINT chk_activities_cost 
                CHECK (cost >= 0)
        )
    `);
    await query('CREATE INDEX idx_activities_trip_id ON activities(trip_id)');
    await query('CREATE INDEX idx_activities_trip_date_time ON activities(trip_id, date, time)');
    console.log('✅ activities table created');
}

async function addMissingUserColumns(columnsToAdd) {
    if (columnsToAdd.includes('full_name')) {
        console.log('Adding full_name column...');
        await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS full_name VARCHAR(255)');
        console.log('✅ full_name added');
    }

    if (columnsToAdd.includes('avatar_url')) {
        console.log('Adding avatar_url column...');
        await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT');
        console.log('✅ avatar_url added');
    }

    if (columnsToAdd.includes('preferences')) {
        console.log('Adding preferences column...');
        await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS preferences JSONB');
        console.log('✅ preferences added');
    }
}

initDatabase();



