import { dbInstance } from './src/lib/db.js';
import * as schema from './src/db/schema.js';
import { events as initialEvents } from './src/lib/data.js';

async function seed() {
  console.log('Seeding local database...');
  for (const event of initialEvents) {
    try {
      await dbInstance.insert(schema.events).values(event);
      console.log(`Inserted event: ${event.title}`);
    } catch (e) {
      console.log(`Skipped event (probably already exists): ${event.title}`);
    }
  }
  console.log('Seeding complete!');
  process.exit(0);
}

seed();
