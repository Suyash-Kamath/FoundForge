import {
  users,
  qrCodes,
  items,
  scanLogs,
  messages,
  orders,
  deliveryRequests,
  tips,
  type User,
  type UpsertUser,
  type QrCode,
  type InsertQrCode,
  type Item,
  type InsertItem,
  type ScanLog,
  type InsertScanLog,
  type Message,
  type InsertMessage,
  type Order,
  type InsertOrder,
  type DeliveryRequest,
  type InsertDeliveryRequest,
  type Tip,
  type InsertTip,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // QR Code operations
  getQrCodes(userId: string): Promise<QrCode[]>;
  getQrCodeByCode(code: string): Promise<QrCode | undefined>;
  getQrCodeById(id: number): Promise<QrCode | undefined>;
  createQrCode(qrCode: InsertQrCode): Promise<QrCode>;
  updateQrCode(id: number, updates: Partial<QrCode>): Promise<QrCode | undefined>;
  createBulkQrCodes(userId: string, count: number): Promise<QrCode[]>;

  // Item operations
  getItems(userId: string): Promise<Item[]>;
  getItemById(id: number): Promise<Item | undefined>;
  getItemByQrCodeId(qrCodeId: number): Promise<Item | undefined>;
  createItem(item: InsertItem): Promise<Item>;
  updateItem(id: number, updates: Partial<Item>): Promise<Item | undefined>;
  deleteItem(id: number): Promise<void>;

  // Scan Log operations
  getScanLogs(userId: string): Promise<ScanLog[]>;
  getScanLogsByQrCode(qrCodeId: number): Promise<ScanLog[]>;
  createScanLog(scanLog: InsertScanLog): Promise<ScanLog>;

  // Message operations
  getMessages(userId: string): Promise<Message[]>;
  getMessagesByItem(itemId: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessagesRead(itemId: number): Promise<void>;

  // Order operations
  getOrders(userId: string): Promise<Order[]>;
  getOrderById(id: number): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: number, updates: Partial<Order>): Promise<Order | undefined>;

  // Delivery Request operations
  getDeliveryRequests(userId: string): Promise<DeliveryRequest[]>;
  getDeliveryRequestsByItem(itemId: number): Promise<DeliveryRequest[]>;
  createDeliveryRequest(request: InsertDeliveryRequest): Promise<DeliveryRequest>;
  updateDeliveryRequest(id: number, updates: Partial<DeliveryRequest>): Promise<DeliveryRequest | undefined>;

  // Tip operations
  getTips(userId: string): Promise<Tip[]>;
  createTip(tip: InsertTip): Promise<Tip>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // QR Code operations
  async getQrCodes(userId: string): Promise<QrCode[]> {
    return db.select().from(qrCodes).where(eq(qrCodes.userId, userId)).orderBy(desc(qrCodes.purchasedAt));
  }

  async getQrCodeByCode(code: string): Promise<QrCode | undefined> {
    const [qrCode] = await db.select().from(qrCodes).where(eq(qrCodes.code, code));
    return qrCode;
  }

  async getQrCodeById(id: number): Promise<QrCode | undefined> {
    const [qrCode] = await db.select().from(qrCodes).where(eq(qrCodes.id, id));
    return qrCode;
  }

  async createQrCode(qrCode: InsertQrCode): Promise<QrCode> {
    const [created] = await db.insert(qrCodes).values(qrCode).returning();
    return created;
  }

  async updateQrCode(id: number, updates: Partial<QrCode>): Promise<QrCode | undefined> {
    const [qrCode] = await db.update(qrCodes).set(updates).where(eq(qrCodes.id, id)).returning();
    return qrCode;
  }

  async createBulkQrCodes(userId: string, count: number): Promise<QrCode[]> {
    const codes: InsertQrCode[] = [];
    for (let i = 0; i < count; i++) {
      const code = `LAFQR-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      codes.push({ code, userId, status: "unmapped" });
    }
    return db.insert(qrCodes).values(codes).returning();
  }

  // Item operations
  async getItems(userId: string): Promise<Item[]> {
    return db.select().from(items).where(eq(items.userId, userId)).orderBy(desc(items.createdAt));
  }

  async getItemById(id: number): Promise<Item | undefined> {
    const [item] = await db.select().from(items).where(eq(items.id, id));
    return item;
  }

  async getItemByQrCodeId(qrCodeId: number): Promise<Item | undefined> {
    const [item] = await db.select().from(items).where(eq(items.qrCodeId, qrCodeId));
    return item;
  }

  async createItem(item: InsertItem): Promise<Item> {
    const [created] = await db.insert(items).values(item).returning();
    return created;
  }

  async updateItem(id: number, updates: Partial<Item>): Promise<Item | undefined> {
    const [item] = await db
      .update(items)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(items.id, id))
      .returning();
    return item;
  }

  async deleteItem(id: number): Promise<void> {
    await db.delete(items).where(eq(items.id, id));
  }

  // Scan Log operations
  async getScanLogs(userId: string): Promise<ScanLog[]> {
    const userItems = await db.select({ id: items.id }).from(items).where(eq(items.userId, userId));
    const itemIds = userItems.map(i => i.id);
    if (itemIds.length === 0) return [];
    
    const allScans = await db.select().from(scanLogs).orderBy(desc(scanLogs.scannedAt));
    return allScans.filter(scan => scan.itemId && itemIds.includes(scan.itemId));
  }

  async getScanLogsByQrCode(qrCodeId: number): Promise<ScanLog[]> {
    return db.select().from(scanLogs).where(eq(scanLogs.qrCodeId, qrCodeId)).orderBy(desc(scanLogs.scannedAt));
  }

  async createScanLog(scanLog: InsertScanLog): Promise<ScanLog> {
    const [created] = await db.insert(scanLogs).values(scanLog).returning();
    return created;
  }

  // Message operations
  async getMessages(userId: string): Promise<Message[]> {
    const userItems = await db.select({ id: items.id }).from(items).where(eq(items.userId, userId));
    const itemIds = userItems.map(i => i.id);
    if (itemIds.length === 0) return [];

    const allMessages = await db.select().from(messages).orderBy(desc(messages.createdAt));
    return allMessages.filter(msg => itemIds.includes(msg.itemId));
  }

  async getMessagesByItem(itemId: number): Promise<Message[]> {
    return db.select().from(messages).where(eq(messages.itemId, itemId)).orderBy(messages.createdAt);
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [created] = await db.insert(messages).values(message).returning();
    return created;
  }

  async markMessagesRead(itemId: number): Promise<void> {
    await db.update(messages).set({ isRead: true }).where(eq(messages.itemId, itemId));
  }

  // Order operations
  async getOrders(userId: string): Promise<Order[]> {
    return db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
  }

  async getOrderById(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [created] = await db.insert(orders).values(order).returning();
    return created;
  }

  async updateOrder(id: number, updates: Partial<Order>): Promise<Order | undefined> {
    const [order] = await db
      .update(orders)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  // Delivery Request operations
  async getDeliveryRequests(userId: string): Promise<DeliveryRequest[]> {
    const userItems = await db.select({ id: items.id }).from(items).where(eq(items.userId, userId));
    const itemIds = userItems.map(i => i.id);
    if (itemIds.length === 0) return [];

    const allRequests = await db.select().from(deliveryRequests).orderBy(desc(deliveryRequests.createdAt));
    return allRequests.filter(req => itemIds.includes(req.itemId));
  }

  async getDeliveryRequestsByItem(itemId: number): Promise<DeliveryRequest[]> {
    return db.select().from(deliveryRequests).where(eq(deliveryRequests.itemId, itemId)).orderBy(desc(deliveryRequests.createdAt));
  }

  async createDeliveryRequest(request: InsertDeliveryRequest): Promise<DeliveryRequest> {
    const [created] = await db.insert(deliveryRequests).values(request).returning();
    return created;
  }

  async updateDeliveryRequest(id: number, updates: Partial<DeliveryRequest>): Promise<DeliveryRequest | undefined> {
    const [request] = await db
      .update(deliveryRequests)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(deliveryRequests.id, id))
      .returning();
    return request;
  }

  // Tip operations
  async getTips(userId: string): Promise<Tip[]> {
    return db.select().from(tips).where(eq(tips.fromUserId, userId)).orderBy(desc(tips.createdAt));
  }

  async createTip(tip: InsertTip): Promise<Tip> {
    const [created] = await db.insert(tips).values(tip).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
