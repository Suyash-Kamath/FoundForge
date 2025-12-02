import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";
import { 
  insertItemSchema, 
  insertMessageSchema, 
  insertOrderSchema,
  insertDeliveryRequestSchema 
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.patch('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // Only allow updating specific safe fields
      const allowedFields = ['firstName', 'lastName', 'phone', 'residentialAddress', 'pickupAddress', 'showEmail', 'showPhone', 'showAddress', 'privacyMode'];
      const updates: Record<string, any> = {};
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }
      const user = await storage.updateUser(userId, updates);
      res.json(user);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // QR Code routes
  app.get('/api/qr-codes', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const qrCodes = await storage.getQrCodes(userId);
      res.json(qrCodes);
    } catch (error) {
      console.error("Error fetching QR codes:", error);
      res.status(500).json({ message: "Failed to fetch QR codes" });
    }
  });

  app.get('/api/qr-codes/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const qrCode = await storage.getQrCodeById(id);
      
      if (!qrCode) {
        return res.status(404).json({ message: "QR code not found" });
      }
      
      // Verify ownership
      if (qrCode.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(qrCode);
    } catch (error) {
      console.error("Error fetching QR code:", error);
      res.status(500).json({ message: "Failed to fetch QR code" });
    }
  });

  app.patch('/api/qr-codes/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      
      // Verify ownership
      const existingQrCode = await storage.getQrCodeById(id);
      if (!existingQrCode) {
        return res.status(404).json({ message: "QR code not found" });
      }
      if (existingQrCode.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Only allow updating safe fields
      const allowedFields = ['status', 'mappedAt', 'deactivatedAt'];
      const updates: Record<string, any> = {};
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }
      
      const qrCode = await storage.updateQrCode(id, updates);
      res.json(qrCode);
    } catch (error) {
      console.error("Error updating QR code:", error);
      res.status(500).json({ message: "Failed to update QR code" });
    }
  });

  // Item routes
  app.get('/api/items', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const items = await storage.getItems(userId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching items:", error);
      res.status(500).json({ message: "Failed to fetch items" });
    }
  });

  app.get('/api/items/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const item = await storage.getItemById(id);
      
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }
      
      // Verify ownership
      if (item.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(item);
    } catch (error) {
      console.error("Error fetching item:", error);
      res.status(500).json({ message: "Failed to fetch item" });
    }
  });

  app.post('/api/items', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { qrCodeId, name, description, category, estimatedValue, imageUrl, recoveryMessage } = req.body;

      // Validate required field
      if (!name || typeof name !== 'string' || name.trim().length === 0) {
        return res.status(400).json({ message: "Item name is required" });
      }

      // If QR code is provided, verify ownership
      if (qrCodeId) {
        const qrCode = await storage.getQrCodeById(qrCodeId);
        if (!qrCode) {
          return res.status(404).json({ message: "QR code not found" });
        }
        if (qrCode.userId !== userId) {
          return res.status(403).json({ message: "Access denied - QR code belongs to another user" });
        }
        if (qrCode.status === 'mapped') {
          return res.status(400).json({ message: "QR code is already mapped to an item" });
        }
      }

      // Create the item with validated fields only
      const item = await storage.createItem({
        name: name.trim(),
        description: description || null,
        category: category || null,
        estimatedValue: estimatedValue || null,
        imageUrl: imageUrl || null,
        recoveryMessage: recoveryMessage || null,
        qrCodeId: qrCodeId || null,
        userId,
      });

      // If QR code is provided, update its status to mapped
      if (qrCodeId) {
        await storage.updateQrCode(qrCodeId, { 
          status: "mapped",
          mappedAt: new Date(),
        });
      }

      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating item:", error);
      res.status(500).json({ message: "Failed to create item" });
    }
  });

  app.patch('/api/items/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      
      // Verify ownership
      const existingItem = await storage.getItemById(id);
      if (!existingItem) {
        return res.status(404).json({ message: "Item not found" });
      }
      if (existingItem.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Only allow updating safe fields
      const allowedFields = ['name', 'description', 'category', 'estimatedValue', 'imageUrl', 'recoveryMessage', 'status'];
      const updates: Record<string, any> = {};
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }
      
      const item = await storage.updateItem(id, updates);
      res.json(item);
    } catch (error) {
      console.error("Error updating item:", error);
      res.status(500).json({ message: "Failed to update item" });
    }
  });

  app.delete('/api/items/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      
      // Verify ownership
      const existingItem = await storage.getItemById(id);
      if (!existingItem) {
        return res.status(404).json({ message: "Item not found" });
      }
      if (existingItem.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // If item was linked to a QR code, update the QR code status
      if (existingItem.qrCodeId) {
        await storage.updateQrCode(existingItem.qrCodeId, { 
          status: "unmapped",
          mappedAt: null,
        });
      }
      
      await storage.deleteItem(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting item:", error);
      res.status(500).json({ message: "Failed to delete item" });
    }
  });

  // Scan logs routes
  app.get('/api/scans', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scans = await storage.getScanLogs(userId);
      res.json(scans);
    } catch (error) {
      console.error("Error fetching scans:", error);
      res.status(500).json({ message: "Failed to fetch scans" });
    }
  });

  // Messages routes
  app.get('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getMessages(userId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { itemId, content, senderType } = req.body;
      
      // Validate required fields
      if (!itemId || !content || !senderType) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      
      // Verify user owns the item they're messaging about
      const item = await storage.getItemById(itemId);
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }
      if (item.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const message = await storage.createMessage({
        itemId,
        content,
        senderType: "owner", // Always owner when authenticated
        senderId: userId,
      });
      
      res.status(201).json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // Order routes
  app.get('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const orders = await storage.getOrders(userId);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.post('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { quantity, stickerDesign, material, totalAmount, shippingAddress } = req.body;

      // Validate required fields
      if (!quantity || !totalAmount || !shippingAddress) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      // Validate quantity is a reasonable number
      if (quantity < 1 || quantity > 1000) {
        return res.status(400).json({ message: "Invalid quantity" });
      }

      // Create the order
      const order = await storage.createOrder({
        userId,
        quantity,
        stickerDesign: stickerDesign || "minimalist",
        material: material || "standard",
        totalAmount,
        shippingAddress,
        status: "paid", // For MVP, we'll assume payment succeeded
      });

      // Generate QR codes for the order
      const qrCodes = await storage.createBulkQrCodes(userId, quantity);

      // Update order status
      await storage.updateOrder(order.id, { status: "shipped" });

      res.status(201).json({ order, qrCodes });
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Delivery routes
  app.get('/api/deliveries', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const deliveries = await storage.getDeliveryRequests(userId);
      res.json(deliveries);
    } catch (error) {
      console.error("Error fetching deliveries:", error);
      res.status(500).json({ message: "Failed to fetch deliveries" });
    }
  });

  // Public scan routes (no auth required)
  app.get('/api/scan/:code', async (req, res) => {
    try {
      const { code } = req.params;
      
      // Find the QR code
      const qrCode = await storage.getQrCodeByCode(code);
      if (!qrCode || qrCode.status === "deactivated") {
        return res.status(404).json({ message: "Invalid or deactivated QR code" });
      }

      // Find the linked item
      const item = await storage.getItemByQrCodeId(qrCode.id);
      if (!item) {
        return res.status(404).json({ message: "No item linked to this QR code" });
      }

      // Get owner info
      const owner = await storage.getUser(item.userId);
      if (!owner) {
        return res.status(404).json({ message: "Owner not found" });
      }

      // Log the scan
      const userAgent = req.headers['user-agent'] || '';
      let deviceType = 'Desktop';
      if (/iPhone|iPad|iPod/i.test(userAgent)) deviceType = 'iOS';
      else if (/Android/i.test(userAgent)) deviceType = 'Android';

      await storage.createScanLog({
        qrCodeId: qrCode.id,
        itemId: item.id,
        deviceType,
        userAgent,
        ipAddress: req.ip || req.connection?.remoteAddress,
      });

      // Return scan page data (privacy-respecting)
      res.json({
        item: {
          id: item.id,
          name: item.name,
          description: item.description,
          category: item.category,
          imageUrl: item.imageUrl,
          recoveryMessage: item.recoveryMessage,
          estimatedValue: item.estimatedValue,
        },
        owner: {
          firstName: owner.firstName,
          lastName: owner.lastName,
          email: owner.showEmail ? owner.email : undefined,
          phone: owner.showPhone ? owner.phone : undefined,
          pickupAddress: owner.showAddress ? owner.pickupAddress : undefined,
          showEmail: owner.showEmail,
          showPhone: owner.showPhone,
          showAddress: owner.showAddress,
          privacyMode: owner.privacyMode,
        },
        qrCode: qrCode.code,
      });
    } catch (error) {
      console.error("Error processing scan:", error);
      res.status(500).json({ message: "Failed to process scan" });
    }
  });

  app.post('/api/scan/:code/message', async (req, res) => {
    try {
      const { code } = req.params;
      const { content, finderSessionId } = req.body;

      // Validate required fields
      if (!content || typeof content !== 'string' || content.trim().length === 0) {
        return res.status(400).json({ message: "Message content is required" });
      }

      // Find the QR code and item
      const qrCode = await storage.getQrCodeByCode(code);
      if (!qrCode) {
        return res.status(404).json({ message: "QR code not found" });
      }

      const item = await storage.getItemByQrCodeId(qrCode.id);
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }

      // Create message from finder
      const message = await storage.createMessage({
        itemId: item.id,
        content: content.trim(),
        senderType: "finder",
        finderSessionId: finderSessionId || null,
      });

      res.status(201).json(message);
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.post('/api/scan/:code/delivery', async (req, res) => {
    try {
      const { code } = req.params;
      const { pickupAddress, finderSessionId } = req.body;

      // Validate required fields
      if (!pickupAddress || typeof pickupAddress !== 'string' || pickupAddress.trim().length === 0) {
        return res.status(400).json({ message: "Pickup address is required" });
      }

      // Find the QR code and item
      const qrCode = await storage.getQrCodeByCode(code);
      if (!qrCode) {
        return res.status(404).json({ message: "QR code not found" });
      }

      const item = await storage.getItemByQrCodeId(qrCode.id);
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }

      // Get owner's address
      const owner = await storage.getUser(item.userId);
      if (!owner) {
        return res.status(404).json({ message: "Owner not found" });
      }

      // Create delivery request
      const deliveryRequest = await storage.createDeliveryRequest({
        itemId: item.id,
        finderSessionId: finderSessionId || null,
        pickupAddress: pickupAddress.trim(),
        dropoffAddress: owner.residentialAddress || owner.pickupAddress || "Address pending",
        status: "pending",
      });

      res.status(201).json(deliveryRequest);
    } catch (error) {
      console.error("Error creating delivery request:", error);
      res.status(500).json({ message: "Failed to create delivery request" });
    }
  });

  return httpServer;
}
