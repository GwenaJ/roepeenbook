import { neon } from "@neondatabase/serverless";
import * as fs from "fs";

const sql = neon(process.env.DATABASE_URL!);

async function importBooks() {
  try {
    const csvContent = fs.readFileSync("attached_assets/book_database_1759508334732.csv", "latin1");
    const lines = csvContent.split(/\r?\n/).filter(line => line.trim());
    
    const headers = lines[0].split(",");
    console.log("Headers:", headers);
    console.log(`Total rows to import: ${lines.length - 1}`);
    
    let imported = 0;
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;
      
      const values: string[] = [];
      let current = "";
      let inQuotes = false;
      
      for (let char of line) {
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(current.trim());
          current = "";
        } else {
          current += char;
        }
      }
      values.push(current.trim());
      
      if (values.length < 15) continue;
      
      const [isbn, title, author, nstc, format, releaseDate, status, deliveryTime, 
             storeStock, priceStr, publisher, firstReleaseYear, language, cbStock, librisUrl, coverUrl] = values;
      
      const price = priceStr ? priceStr.replace(/[^\d.,]/g, '').replace(',', '.') : '0';
      const cleanStoreStock = parseInt(storeStock) || 0;
      const cleanCbStock = parseInt(cbStock) || 0;
      
      await sql`
        INSERT INTO books (
          isbn, title, author, nstc, format, release_date, status, delivery_time,
          store_stock, price, publisher, first_release_year, language, cb_stock,
          libris_url, cover_url, branch
        ) VALUES (
          ${isbn},
          ${title},
          ${author},
          ${nstc},
          ${format},
          ${releaseDate},
          ${status},
          ${deliveryTime},
          ${cleanStoreStock},
          ${price},
          ${publisher},
          ${firstReleaseYear},
          ${language},
          ${cleanCbStock},
          ${librisUrl},
          ${coverUrl},
          'Amsterdam'
        )
        ON CONFLICT (isbn) DO UPDATE SET
          store_stock = EXCLUDED.store_stock,
          cb_stock = EXCLUDED.cb_stock,
          price = EXCLUDED.price
      `;
      
      imported++;
      if (imported % 10 === 0) {
        console.log(`Imported ${imported} books...`);
      }
    }
    
    console.log(`✅ Successfully imported ${imported} books`);
    
  } catch (error) {
    console.error("❌ Import failed:", error);
    process.exit(1);
  }
}

importBooks();
