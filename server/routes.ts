import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOrderItemSchema, insertInventoryCountSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  app.get("/api/books/search", async (req, res) => {
    try {
      const title = req.query.title as string | undefined;
      const author = req.query.author as string | undefined;
      
      // Need at least one search parameter
      if ((!title || title.trim().length === 0) && (!author || author.trim().length === 0)) {
        return res.json([]);
      }
      
      const books = await storage.searchBooks({ 
        title: title?.trim(), 
        author: author?.trim() 
      });
      res.json(books);
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ error: "Search failed" });
    }
  });

  app.get("/api/books/:isbn", async (req, res) => {
    try {
      const book = await storage.getBook(req.params.isbn);
      if (!book) {
        return res.status(404).json({ error: "Book not found" });
      }
      res.json(book);
    } catch (error) {
      console.error("Get book error:", error);
      res.status(500).json({ error: "Failed to get book" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const order = await storage.createOrder();
      res.json(order);
    } catch (error) {
      console.error("Create order error:", error);
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      console.error("Get orders error:", error);
      res.status(500).json({ error: "Failed to get orders" });
    }
  });

  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      console.error("Get order error:", error);
      res.status(500).json({ error: "Failed to get order" });
    }
  });

  app.post("/api/orders/:id/items", async (req, res) => {
    try {
      const validated = insertOrderItemSchema.parse({
        ...req.body,
        orderId: req.params.id
      });
      
      const item = await storage.addOrderItem(validated);
      res.json(item);
    } catch (error) {
      console.error("Add order item error:", error);
      res.status(400).json({ error: "Failed to add order item" });
    }
  });

  app.delete("/api/orders/:id", async (req, res) => {
    try {
      await storage.deleteOrder(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete order error:", error);
      res.status(500).json({ error: "Failed to delete order" });
    }
  });

  app.get("/api/order-items", async (req, res) => {
    try {
      const orders = await storage.getOrders();
      const items = orders.flatMap(order => order.items);
      res.json(items);
    } catch (error) {
      console.error("Get order items error:", error);
      res.status(500).json({ error: "Failed to get order items" });
    }
  });

  app.post("/api/order-items", async (req, res) => {
    try {
      const validated = insertOrderItemSchema.parse(req.body);
      const item = await storage.addOrderItem(validated);
      res.json(item);
    } catch (error) {
      console.error("Create order item error:", error);
      res.status(400).json({ error: "Failed to create order item" });
    }
  });

  app.delete("/api/order-items/:id", async (req, res) => {
    try {
      await storage.deleteOrderItem(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete order item error:", error);
      res.status(500).json({ error: "Failed to delete order item" });
    }
  });

  app.patch("/api/order-items/:id", async (req, res) => {
    try {
      const { quantity } = req.body;
      if (!quantity || quantity < 1) {
        return res.status(400).json({ error: "Invalid quantity" });
      }
      const item = await storage.updateOrderItemQuantity(req.params.id, quantity);
      res.json(item);
    } catch (error) {
      console.error("Update order item error:", error);
      res.status(500).json({ error: "Failed to update order item" });
    }
  });

  app.post("/api/inventory", async (req, res) => {
    try {
      const validated = insertInventoryCountSchema.parse(req.body);
      const count = await storage.createInventoryCount(validated);
      res.json(count);
    } catch (error) {
      console.error("Create inventory count error:", error);
      res.status(400).json({ error: "Failed to create inventory count" });
    }
  });

  app.get("/api/inventory", async (req, res) => {
    try {
      const counts = await storage.getInventoryCounts();
      res.json(counts);
    } catch (error) {
      console.error("Get inventory counts error:", error);
      res.status(500).json({ error: "Failed to get inventory counts" });
    }
  });

  app.delete("/api/inventory/:id", async (req, res) => {
    try {
      await storage.deleteInventoryCount(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete inventory count error:", error);
      res.status(500).json({ error: "Failed to delete inventory count" });
    }
  });

  app.patch("/api/inventory/:id", async (req, res) => {
    try {
      const { quantity } = req.body;
      if (!quantity || quantity < 1) {
        return res.status(400).json({ error: "Invalid quantity" });
      }
      const item = await storage.updateInventoryQuantity(req.params.id, quantity);
      res.json(item);
    } catch (error) {
      console.error("Update inventory count error:", error);
      res.status(500).json({ error: "Failed to update inventory count" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
