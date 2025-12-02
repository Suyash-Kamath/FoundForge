import { sql, relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  serial,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - Required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - Required for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  phone: varchar("phone"),
  residentialAddress: text("residential_address"),
  pickupAddress: text("pickup_address"),
  showEmail: boolean("show_email").default(true),
  showPhone: boolean("show_phone").default(false),
  showAddress: boolean("show_address").default(false),
  privacyMode: varchar("privacy_mode").default("public"), // public or private
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// QR Codes table
export const qrCodes = pgTable("qr_codes", {
  id: serial("id").primaryKey(),
  code: varchar("code").unique().notNull(), // Unique QR identifier like LAFQR-12345
  userId: varchar("user_id").references(() => users.id),
  status: varchar("status").default("unmapped"), // unmapped, mapped, deactivated
  purchasedAt: timestamp("purchased_at").defaultNow(),
  mappedAt: timestamp("mapped_at"),
  deactivatedAt: timestamp("deactivated_at"),
});

// Items linked to QR codes
export const items = pgTable("items", {
  id: serial("id").primaryKey(),
  qrCodeId: integer("qr_code_id").references(() => qrCodes.id).unique(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  category: varchar("category"), // bag, keys, electronics, wallet, etc.
  estimatedValue: decimal("estimated_value", { precision: 10, scale: 2 }),
  imageUrl: text("image_url"),
  recoveryMessage: text("recovery_message"),
  status: varchar("status").default("active"), // active, lost, found, recovered
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Scan logs for analytics
export const scanLogs = pgTable("scan_logs", {
  id: serial("id").primaryKey(),
  qrCodeId: integer("qr_code_id").references(() => qrCodes.id).notNull(),
  itemId: integer("item_id").references(() => items.id),
  deviceType: varchar("device_type"), // iOS, Android, Desktop
  userAgent: text("user_agent"),
  ipAddress: varchar("ip_address"),
  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),
  city: varchar("city"),
  country: varchar("country"),
  scannedAt: timestamp("scanned_at").defaultNow(),
});

// Messages between owners and finders
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").references(() => items.id).notNull(),
  senderId: varchar("sender_id").references(() => users.id),
  senderType: varchar("sender_type").notNull(), // owner or finder
  finderSessionId: varchar("finder_session_id"), // For anonymous finders
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Orders for sticker purchases
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  quantity: integer("quantity").notNull(),
  stickerDesign: varchar("sticker_design").default("minimalist"),
  material: varchar("material").default("standard"), // standard, waterproof, vinyl
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status").default("pending"), // pending, paid, shipped, delivered
  shippingAddress: text("shipping_address"),
  stripePaymentId: varchar("stripe_payment_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Delivery requests for item returns
export const deliveryRequests = pgTable("delivery_requests", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").references(() => items.id).notNull(),
  finderSessionId: varchar("finder_session_id"),
  finderId: varchar("finder_id").references(() => users.id),
  pickupAddress: text("pickup_address").notNull(),
  dropoffAddress: text("dropoff_address").notNull(),
  status: varchar("status").default("pending"), // pending, confirmed, in_transit, delivered
  estimatedCost: decimal("estimated_cost", { precision: 10, scale: 2 }),
  trackingNumber: varchar("tracking_number"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tips for finders
export const tips = pgTable("tips", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").references(() => items.id).notNull(),
  fromUserId: varchar("from_user_id").references(() => users.id).notNull(),
  toSessionId: varchar("to_session_id"), // For anonymous finders
  toUserId: varchar("to_user_id").references(() => users.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status").default("pending"), // pending, paid, claimed
  stripePaymentId: varchar("stripe_payment_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Sticker products/designs
export const stickerDesigns = pgTable("sticker_designs", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull(),
  isCustomizable: boolean("is_customizable").default(false),
  category: varchar("category"), // minimalist, colorful, premium
  isActive: boolean("is_active").default(true),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  qrCodes: many(qrCodes),
  items: many(items),
  orders: many(orders),
  sentMessages: many(messages),
}));

export const qrCodesRelations = relations(qrCodes, ({ one, many }) => ({
  user: one(users, { fields: [qrCodes.userId], references: [users.id] }),
  item: one(items),
  scanLogs: many(scanLogs),
}));

export const itemsRelations = relations(items, ({ one, many }) => ({
  qrCode: one(qrCodes, { fields: [items.qrCodeId], references: [qrCodes.id] }),
  user: one(users, { fields: [items.userId], references: [users.id] }),
  scanLogs: many(scanLogs),
  messages: many(messages),
  deliveryRequests: many(deliveryRequests),
  tips: many(tips),
}));

export const scanLogsRelations = relations(scanLogs, ({ one }) => ({
  qrCode: one(qrCodes, { fields: [scanLogs.qrCodeId], references: [qrCodes.id] }),
  item: one(items, { fields: [scanLogs.itemId], references: [items.id] }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  item: one(items, { fields: [messages.itemId], references: [items.id] }),
  sender: one(users, { fields: [messages.senderId], references: [users.id] }),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
}));

export const deliveryRequestsRelations = relations(deliveryRequests, ({ one }) => ({
  item: one(items, { fields: [deliveryRequests.itemId], references: [items.id] }),
  finder: one(users, { fields: [deliveryRequests.finderId], references: [users.id] }),
}));

export const tipsRelations = relations(tips, ({ one }) => ({
  item: one(items, { fields: [tips.itemId], references: [items.id] }),
  fromUser: one(users, { fields: [tips.fromUserId], references: [users.id] }),
  toUser: one(users, { fields: [tips.toUserId], references: [users.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertQrCodeSchema = createInsertSchema(qrCodes).omit({ id: true, purchasedAt: true });
export const insertItemSchema = createInsertSchema(items).omit({ id: true, createdAt: true, updatedAt: true });
export const insertScanLogSchema = createInsertSchema(scanLogs).omit({ id: true, scannedAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true, isRead: true });
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true, updatedAt: true });
export const insertDeliveryRequestSchema = createInsertSchema(deliveryRequests).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTipSchema = createInsertSchema(tips).omit({ id: true, createdAt: true });
export const insertStickerDesignSchema = createInsertSchema(stickerDesigns).omit({ id: true });

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type QrCode = typeof qrCodes.$inferSelect;
export type InsertQrCode = z.infer<typeof insertQrCodeSchema>;

export type Item = typeof items.$inferSelect;
export type InsertItem = z.infer<typeof insertItemSchema>;

export type ScanLog = typeof scanLogs.$inferSelect;
export type InsertScanLog = z.infer<typeof insertScanLogSchema>;

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export type DeliveryRequest = typeof deliveryRequests.$inferSelect;
export type InsertDeliveryRequest = z.infer<typeof insertDeliveryRequestSchema>;

export type Tip = typeof tips.$inferSelect;
export type InsertTip = z.infer<typeof insertTipSchema>;

export type StickerDesign = typeof stickerDesigns.$inferSelect;
export type InsertStickerDesign = z.infer<typeof insertStickerDesignSchema>;
