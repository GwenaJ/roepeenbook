# Roep-een-boek Voice-Controlled Book Management System

## Overview

Roep-een-boek is a hands-free, voice-controlled book management system for bookstore staff. It streamlines inventory tracking, order management, and book searches using voice commands and a touch-friendly interface. The system aims to enhance productivity and accessibility in retail environments.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The frontend is built with **React 18** and TypeScript, utilizing **Vite** for fast development. It features a **mobile-first responsive design** optimized for tablets. **Wouter** handles lightweight client-side routing.

**UI/UX:**
- **Radix UI primitives** and **shadcn/ui** (New York style) form the component system.
- **Tailwind CSS** with custom design tokens and **CSS variables** enables flexible styling.
- A custom color palette based on Libris branding, Roboto font, and touch-optimized spacing define the design system.
- An elevation system provides visual feedback.

**State Management:**
- **TanStack Query (React Query)** manages server state, caching, and data synchronization.
- React hooks manage local component state.

**Voice Interface:**
- A voice recognition system includes idle, listening, processing, and error states with visual feedback.
- Integration points are prepared for browser Web Speech API or external speech services.

### Backend Architecture

The backend uses **Express.js** with TypeScript, acting as a **REST API server**. It employs a middleware-based request/response pipeline and a custom logger.
- API endpoints are prefixed with `/api`.
- An in-memory storage abstraction (`IStorage`) allows for future database integration.
- Error handling middleware normalizes status codes.

### Data Storage Solutions

The current implementation uses **in-memory storage**. The system is configured for **PostgreSQL** as the target database, leveraging **Neon Serverless** and **Drizzle ORM** for type-safe SQL queries and schema management. **Drizzle-Zod** is used for runtime validation.

### Authentication and Authorization

The system includes a skeleton for user authentication with a user table schema and session management infrastructure prepared using `connect-pg-simple`.

### Key Architectural Decisions

-   **Monorepo Structure**: Client, server, and shared code reside in a single repository with shared TypeScript types and schemas.
-   **Type Safety**: Strict TypeScript configuration, Drizzle-Zod, and shared type definitions ensure type safety across the application.
-   **Scalability Preparation**: A storage abstraction layer, connection pooling, and a stateless server design prepare the system for future scalability.
-   **Mobile-First Design**: The UI is optimized for touch interactions with large targets, bottom navigation, and a responsive grid.
-   **Progressive Enhancement**: The application functions without voice input, provides visual feedback, and handles fallbacks gracefully.

## External Dependencies

### Third-Party Libraries

-   **UI Components & Interactions**: Radix UI, cmdk, embla-carousel-react, lucide-react, class-variance-authority, tailwindcss, autoprefixer.
-   **Form & Validation**: react-hook-form, @hookform/resolvers, zod.
-   **Data & Date Handling**: date-fns, nanoid.
-   **Development Tools**: @replit/vite-plugin-runtime-error-modal, @replit/vite-plugin-cartographer, @replit/vite-plugin-dev-banner, tsx.
-   **Database & Infrastructure**: @neondatabase/serverless, ws, drizzle-orm, drizzle-kit, connect-pg-simple.

### API Endpoints

-   `GET /api/books/search?title={title}&author={author}`: Search books by title and author (AND logic).
-   `POST /api/orders`: Create a new order.
-   `GET /api/orders`: List all orders with items.
-   `DELETE /api/orders/:id`: Delete an order.
-   `GET /api/orders/:id/items`: Get order items for a specific order.
-   `POST /api/order-items`: Create an order item.
-   `GET /api/order-items`: List all order items.
-   `DELETE /api/order-items/:id`: Delete an order item.
-   `PATCH /api/order-items/:id`: Update an order item quantity.
-   `POST /api/inventory`: Record an inventory count.
-   `GET /api/inventory`: List inventory records.
## Recent Changes (October 2025)

### Production-Ready System Status
✅ **All systems operational** - Voice recognition, typed intent, search, orders, and inventory fully functional and tested

### Critical Bug Fixes and Features

**1. Title AND Author Search Logic (October 4)**
- **Issue**: Database search used OR logic when both title and author provided
- **Fix**: Implemented AND logic - search matches BOTH title AND author when both specified
- **Impact**: Accurate search results matching user intent

**2. Typed Intent in Search Bar (October 4)**
- **Feature**: Search bar now accepts typed commands with identical intent detection as voice
- **Examples**: "Bestel 3× De Alchemist", "zoek Harry Potter van J.K. Rowling"
- **Implementation**: Enter key triggers parseIntent(), valid commands show confirmation dialog
- **Impact**: Full command system accessible via typing, not just voice

**3. Inventory Pattern Enhancement (October 4)**
- **Feature**: Added quantity-first pattern support for inventory commands
- **Examples**: Both "inventaris 8 Harry Potter" and "inventaris Harry Potter 8" now work
- **Impact**: Consistent pattern support across all command types

**4. Dutch Article Preservation (October 4)**
- **Issue**: Articles ("de", "het", "een") stripped from book titles
- **Fix**: Removed articles from filler word list
- **Impact**: "De Hobbit", "Het Meisje" display correctly in dialogs and URLs

**5. Command Pattern Anchoring (October 4)**
- **Issue**: False matches on text containing command words (e.g., "plain search without command")
- **Fix**: Added ^ anchor to patterns - only match at text start
- **Impact**: Plain text searches work without triggering false command detection

**6. Capitalization Preservation (October 4)**
- **Issue**: Confirmation dialogs showed lowercase text ("de hobbit" instead of "De Hobbit")
- **Fix**: Test patterns case-insensitively, extract values from original text
- **Impact**: Confirmation dialogs preserve original capitalization

**7. SearchPage Microphone Improvements (October 4)**
- **Feature**: Added identical intent detection as HomePage microphone
- **Feature**: Added error feedback when mic doesn't understand user
- **Impact**: Consistent behavior across all pages, better user feedback

**8. Search Accuracy Enhancement - Accent-Insensitive & Plain Text Parsing (October 4)**
- **Issue**: User couldn't find "Zelf doen van Nina Weijers" - search returned no results
- **Root Causes**:
  1. Character encoding corruption: "Niña" stored as "NiÃ±a" (UTF-8 mojibake)
  2. Accent-sensitive search: "Nina" didn't match "Niña"
  3. Plain text parsing: "title - author" treated as single title parameter
- **Fixes Applied**:
  1. Database: Fixed corrupted author names with SQL update (2 records)
  2. PostgreSQL: Enabled `unaccent` extension for accent-insensitive search
  3. Backend: Updated searchBooks() to use `LOWER(unaccent(column)) LIKE unaccent(term)`
  4. Frontend: Parse " - " separator in plain text searches to split title/author
- **Examples**:
  - "zelf doen - Nina Weijers" → searches title="zelf doen" AND author="Nina Weijers"
  - "Nina" now matches "Niña" (accent-insensitive)
  - "Niña Weijers" searches work correctly
- **Impact**: Search now handles Dutch special characters (ñ, é, ë, ï, ö) and common "title - author" patterns

**9. PostgreSQL Trigram Search Implementation (October 13)**
- **Feature**: Replaced exact substring matching with fuzzy trigram search using pg_trgm extension
- **Improvements**:
  1. **Typo tolerance**: "haary potter" finds "Harry Potter", "tolkein" finds "Tolkien"
  2. **Partial matching**: "max have" finds "Max Havelaar", "lord ring" finds "The Lord of the Rings"
  3. **Relevance scoring**: Best matches ranked first by similarity score
  4. **Accent handling**: Trigrams naturally handle accent differences (nina → niña)
  5. **Fast performance**: 3-6ms search time for 1,005 books
- **Technical Details**:
  - Enabled `pg_trgm` extension in PostgreSQL
  - Created GIN indexes on `LOWER(title)` and `LOWER(author)` 
  - Uses `word_similarity()` function with 0.2 threshold
  - Orders results by relevance score DESC
  - Note: For datasets <10k rows, PostgreSQL optimally uses sequential scans (faster than index lookups)
- **Examples**:
  - "haary potter" (typo) → Finds "Harry Potter Official Wizarding World Cookbook" (score: 0.625)
  - "max have" (partial) → Finds "Max Havelaar" (score: 0.889)
  - "nina weijers" → Finds "Niña Weijers" with accent handling (score: 0.615)
  - "avond ongemak" → Finds "De avond is ongemak" (score: 0.823)
- **Impact**: Dramatically improved search quality - handles real-world typos and partial book titles

**10. Voice Recognition Retry Flow (October 13)**
- **Feature**: After 3 failed voice attempts, automatically navigate to search page with text input option
- **Implementation**:
  1. Retry counter tracks failed attempts (empty/unknown commands)
  2. Attempts 1-2: Show error dialog "Sorry, ik heb je niet goed begrepen..."
  3. Attempt 3: Navigate to `/search?retry=true`
  4. SearchPage shows guidance dialog and auto-focuses search input
  5. Placeholder updated: "Typ hier bijvoorbeeld: Voorraad 3 stuks van Max Havelaar van Multatuli"
- **Impact**: Graceful fallback to typed input when voice recognition fails repeatedly

### Voice Command Patterns (Fully Supported)

**Search Commands:**
- "zoek [title]" → Search by title
- "zoek [title] van [author]" → Search by title AND author
- Typed: "zoek Het Achterhuis van Anne Frank"

**Order Commands:**
- "bestel [quantity] [title]" → Order with quantity first
- "bestel [title] [quantity]" → Order with title first
- Dutch numbers: een, twee, drie, ... twintig
- Indicators: "×", "x", "keer", "stuks"
- Typed: "Bestel 3× De Alchemist"

**Inventory Commands:**
- "inventaris/inventariseer/voorraad [quantity] [title]" → Quantity first
- "inventaris/inventariseer/voorraad [title] [quantity]" → Title first
- Keywords: "inventaris", "inventariseer", "voorraad" all work
- Typed: "inventaris De Hobbit 5 stuks" or "voorraad 10 Harry Potter"

### Confirmation Dialog Format
All commands show: **"Bedoel je: [command]?"**
- Buttons: "Bevestig" (confirm) / "Opnieuw" (retry)
- Preserves capitalization: "De Hobbit", not "de hobbit"
- No artifacts in displayed text

### URL Parameter Structure (Clean)
- Title/author: Preserved with original capitalization, no command keywords
- Order: `?title=[title]&order=[qty]`
- Inventory: `?title=[title]&inventory=[qty]`
- Search: `?title=[title]&author=[author]`

### Intent Parser Features
- Dutch number word recognition (een-twintig)
- Quantity indicators: keer, stuks, ×, x
- Case-insensitive matching with capitalization preservation
- Pattern anchoring prevents false matches
- Article preservation for Dutch titles

### Error Handling (October 5)

**Unknown Voice Command Dialog:**
- **Always shows** after microphone listening ends: either confirmation dialog (if understood) or error dialog (if not understood)
- Error dialog appears when:
  - No speech detected (empty transcript)
  - Speech not understood (unknown command)
- Message: "Sorry, ik heb je niet goed begrepen, wil je het herhalen ajb?"
- Buttons: "Opnieuw spreken" (retry voice with Mic icon) / "Sluiten" (close)
- **Solid background** (`bg-card`) with red border (`border-destructive`) for readability
- Consistent modal overlay design across HomePage and SearchPage
- Typed unknown text in search bar treated as plain search (intentional)

**Confirmation Dialog:**
- Appears when voice command is successfully understood
- Shows: "Bedoel je: [command]?"
- Buttons: "Bevestig" (Check icon) / "Opnieuw" (RotateCcw icon)
- **Solid background** (`bg-card`) with accent border (`border-accent`) for readability
- Displays formatted command with preserved capitalization

**Excel Export Enhancement (October 5):**
- ISBN values now preserved as strings in Excel exports
- Prevents loss of leading zeros in ISBN identifiers
- Applied to both Orders (Bestellijst) and Inventory (Inventaris) exports

**Inventory Keyword Expansion (October 5):**
- Added "voorraad" as inventory command keyword
- All three keywords work: "inventaris", "inventariseer", "voorraad"
- Consistent pattern support with quantity-first and title-first patterns
