#!/usr/bin/env node

import mongoose from 'mongoose';
import seeder from '../seeder.js';
import dotenv from 'dotenv';

dotenv.config();

async function runSeeder() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-crm');
    console.log('Connected to MongoDB');

    console.log('Clearing existing data...');
    await seeder.deleteAll();
    console.log('Existing data cleared');

    console.log('Seeding new data...');
    await seeder.seed();
    console.log('Data seeded successfully');

    console.log('Disconnecting from MongoDB...');
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

runSeeder();
