import { 
  type User, 
  type InsertUser, 
  type Book,
  type Order,
  type OrderItem,
  type InsertOrder,
  type InsertOrderItem,
  type InventoryCount,
  type InsertInventoryCount 
} from "@shared/schema";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  searchBooks(params: { title?: string; author?: string }): Promise<Book[]>;
  getBook(isbn: string): Promise<Book | undefined>;
  
  createOrder(): Promise<Order>;
  getOrders(): Promise<(Order & { items: OrderItem[] })[]>;
  getOrder(id: string): Promise<(Order & { items: OrderItem[] }) | undefined>;
  addOrderItem(item: InsertOrderItem): Promise<OrderItem>;
  deleteOrder(id: string): Promise<void>;
  deleteOrderItem(id: string): Promise<void>;
  updateOrderItemQuantity(id: string, quantity: number): Promise<OrderItem>;
  
  createInventoryCount(count: InsertInventoryCount): Promise<InventoryCount>;
  getInventoryCounts(): Promise<InventoryCount[]>;
  deleteInventoryCount(id: string): Promise<void>;
  updateInventoryQuantity(id: string, quantity: number): Promise<InventoryCount>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await sql`SELECT * FROM users WHERE id = ${id}`;
    return result[0] as User | undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await sql`SELECT * FROM users WHERE username = ${username}`;
    return result[0] as User | undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await sql`
      INSERT INTO users (username, password)
      VALUES (${insertUser.username}, ${insertUser.password})
      RETURNING *
    `;
    return result[0] as User;
  }

  private mapBookFields(row: any): Book {
    return {
      isbn: row.isbn,
      title: row.title,
      author: row.author,
      nstc: row.nstc,
      format: row.format,
      releaseDate: row.release_date,
      status: row.status,
      deliveryTime: row.delivery_time,
      storeStock: row.store_stock,
      price: row.price,
      publisher: row.publisher,
      firstReleaseYear: row.first_release_year,
      language: row.language,
      cbStock: row.cb_stock,
      librisUrl: row.libris_url,
      coverUrl: row.cover_url,
      branch: row.branch,
    };
  }

  async searchBooks(params: { title?: string; author?: string }): Promise<Book[]> {
    const { title, author } = params;
    
    // PostgreSQL trigram search with fuzzy matching and typo tolerance
    // Uses pg_trgm extension for similarity scoring with GIN indexes on LOWER(column)
    // Threshold 0.2 = catches fuzzy matches (typos, partial words)
    // Note: trigram similarity handles accent differences naturally, so unaccent() is not needed
    
    if (title && author) {
      // Both provided: search for books matching BOTH title AND author with relevance scoring
      const result = await sql`
        SELECT *, 
          (word_similarity(${title.toLowerCase()}, LOWER(title)) + 
           word_similarity(${author.toLowerCase()}, LOWER(author))) / 2 AS relevance
        FROM books 
        WHERE word_similarity(${title.toLowerCase()}, LOWER(title)) > 0.2
          AND word_similarity(${author.toLowerCase()}, LOWER(author)) > 0.2
        ORDER BY relevance DESC, title
        LIMIT 50
      `;
      return result.map(row => this.mapBookFields(row));
    } else if (title) {
      // Only title provided: search by title with fuzzy matching
      const result = await sql`
        SELECT *, 
          word_similarity(${title.toLowerCase()}, LOWER(title)) AS relevance
        FROM books 
        WHERE word_similarity(${title.toLowerCase()}, LOWER(title)) > 0.2
        ORDER BY relevance DESC, title
        LIMIT 50
      `;
      return result.map(row => this.mapBookFields(row));
    } else if (author) {
      // Only author provided: search by author with fuzzy matching
      const result = await sql`
        SELECT *, 
          word_similarity(${author.toLowerCase()}, LOWER(author)) AS relevance
        FROM books 
        WHERE word_similarity(${author.toLowerCase()}, LOWER(author)) > 0.2
        ORDER BY relevance DESC, title
        LIMIT 50
      `;
      return result.map(row => this.mapBookFields(row));
    } else {
      // Nothing provided: return empty array
      return [];
    }
  }

  async getBook(isbn: string): Promise<Book | undefined> {
    const result = await sql`SELECT * FROM books WHERE isbn = ${isbn}`;
    return result[0] ? this.mapBookFields(result[0]) : undefined;
  }

  async createOrder(): Promise<Order> {
    const result = await sql`
      INSERT INTO orders (status)
      VALUES ('pending')
      RETURNING *
    `;
    return result[0] as Order;
  }

  async getOrders(): Promise<(Order & { items: OrderItem[] })[]> {
    const orders = await sql`SELECT * FROM orders ORDER BY created_at DESC`;
    
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await sql`
          SELECT * FROM order_items WHERE order_id = ${order.id}
        `;
        return { ...order, items } as Order & { items: OrderItem[] };
      })
    );
    
    return ordersWithItems;
  }

  async getOrder(id: string): Promise<(Order & { items: OrderItem[] }) | undefined> {
    const orderResult = await sql`SELECT * FROM orders WHERE id = ${id}`;
    if (orderResult.length === 0) return undefined;
    
    const items = await sql`SELECT * FROM order_items WHERE order_id = ${id}`;
    return { ...orderResult[0], items } as Order & { items: OrderItem[] };
  }

  async addOrderItem(item: InsertOrderItem): Promise<OrderItem> {
    const result = await sql`
      INSERT INTO order_items (order_id, isbn, quantity, title, author)
      VALUES (${item.orderId}, ${item.isbn}, ${item.quantity}, ${item.title}, ${item.author})
      RETURNING *
    `;
    return result[0] as OrderItem;
  }

  async deleteOrder(id: string): Promise<void> {
    await sql`DELETE FROM orders WHERE id = ${id}`;
  }

  async deleteOrderItem(id: string): Promise<void> {
    await sql`DELETE FROM order_items WHERE id = ${id}`;
  }

  async updateOrderItemQuantity(id: string, quantity: number): Promise<OrderItem> {
    const result = await sql`
      UPDATE order_items 
      SET quantity = ${quantity}
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0] as OrderItem;
  }

  async createInventoryCount(count: InsertInventoryCount): Promise<InventoryCount> {
    const result = await sql`
      INSERT INTO inventory_counts (isbn, counted_quantity, title, author)
      VALUES (${count.isbn}, ${count.countedQuantity}, ${count.title}, ${count.author})
      RETURNING 
        id,
        isbn,
        counted_quantity as "countedQuantity",
        counted_at as "countedAt",
        title,
        author
    `;
    return result[0] as InventoryCount;
  }

  async getInventoryCounts(): Promise<InventoryCount[]> {
    const result = await sql`
      SELECT 
        id,
        isbn,
        counted_quantity as "countedQuantity",
        counted_at as "countedAt",
        title,
        author
      FROM inventory_counts 
      ORDER BY counted_at DESC
    `;
    return result as InventoryCount[];
  }

  async deleteInventoryCount(id: string): Promise<void> {
    await sql`DELETE FROM inventory_counts WHERE id = ${id}`;
  }

  async updateInventoryQuantity(id: string, quantity: number): Promise<InventoryCount> {
    const result = await sql`
      UPDATE inventory_counts 
      SET counted_quantity = ${quantity}
      WHERE id = ${id}
      RETURNING 
        id,
        isbn,
        counted_quantity as "countedQuantity",
        counted_at as "countedAt",
        title,
        author
    `;
    return result[0] as InventoryCount;
  }
}

export const storage = new DatabaseStorage();
