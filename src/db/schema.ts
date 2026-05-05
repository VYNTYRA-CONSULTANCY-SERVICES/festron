import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  role: text('role').notNull().default('user'),
});

export const events = sqliteTable('events', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  date: text('date').notNull(),
  location: text('location').notNull(),
  imageUrl: text('image_url').notNull(),
  imageHint: text('image_hint').notNull().default(''),
  isFree: integer('is_free', { mode: 'boolean' }).notNull().default(true),
  price: integer('price'), // optional
  qrCodeUrl: text('qr_code_url'), // optional
  category: text('category').notNull(),
  registeredCount: integer('registered_count').notNull().default(0),
});

export const registrations = sqliteTable('registrations', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  eventId: text('event_id').notNull().references(() => events.id),
  status: text('status').notNull().default('pending'), // 'pending', 'confirmed', 'cancelled'
  attended: integer('attended', { mode: 'boolean' }).notNull().default(false),
  transactionId: text('transaction_id'),
});
