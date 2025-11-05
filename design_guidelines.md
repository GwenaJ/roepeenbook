# Design Guidelines: Roep-een-boek Voice-Controlled Book Management System

## Design Approach

**Utility-First Retail Application**
This is a hands-free, productivity-focused tool for bookstore staff in retail environments. Design priorities: efficiency, clarity, touch-friendliness, and immediate visual feedback. Inspired by modern POS systems (Square) and inventory apps (Scandit) - clean, professional, and optimized for quick interactions in busy retail settings.

## Core Design Elements

### A. Color Palette

**Primary Colors:**
- Brand Red: `#E30613` (Libris primary - use for headers, primary CTAs, active states)
- Warm Orange: `#FF8C42` (Accent - use sparingly for highlights, secondary actions)
- Background: `#F5F5F5` (Light grey - main app background)
- Card Background: `#FFFFFF` (Pure white for cards and content areas)

**Utility Colors:**
- Border/Divider: `#E5E5E5` (Subtle grey for separators)
- Text Primary: `#1A1A1A` (Near black for body text)
- Text Secondary: `#666666` (Grey for metadata, timestamps)
- Success/Active: `#28A745` (Green for voice active states, success confirmations)
- Warning: `#FFC107` (For low stock alerts)
- Error: `#DC3545` (For failed commands, validation errors)

### B. Typography

**Font Stack:**
- Primary: `'Roboto', sans-serif` (400, 500, 700 weights)
- Alternative: `'Open Sans', sans-serif` (fallback)

**Type Scale:**
- Page Title: 28px / Bold / #1A1A1A
- Section Header: 20px / Medium / #1A1A1A
- Card Title: 16px / Medium / #1A1A1A
- Body Text: 14px / Regular / #1A1A1A
- Metadata/Labels: 12px / Regular / #666666
- Voice Command Feedback: 18px / Medium / #E30613

### C. Layout System

**Spacing Units:** Use Tailwind units of `p-4, p-5, p-6, p-8` (16px, 20px, 24px, 32px)
- Standard padding: `p-5` (20px) for cards and containers
- Section spacing: `mb-6` to `mb-8` between major sections
- Tight spacing: `gap-4` within card content
- Generous touch targets: Minimum 44px height for all interactive elements

**Grid System:**
- Mobile-first single column layout
- Cards at full width minus horizontal padding (p-4)
- Maximum container width: 640px centered for larger screens

### D. Component Library

**Voice Activation Button:**
- Large circular button (72px diameter) fixed at bottom center
- States:
  - Idle: White background, #E30613 microphone icon, subtle shadow
  - Listening: Pulsing #28A745 background with white icon, animated ring
  - Processing: #FF8C42 background with spinner animation
  - Error: #DC3545 background with shake animation
- Position: Fixed bottom with 24px bottom margin, centered horizontally

**Book Result Cards:**
- White background with 1px #E5E5E5 border, 8px border radius
- Layout: Vertical stack with 16px internal padding
- Title: 16px Medium, #1A1A1A
- Author/ISBN: 12px Regular, #666666
- Stock indicator: Pill badge with appropriate color (green/orange/red)
- Libris link: Small external link icon with #E30613 color
- Touch target: Full card clickable, minimum 60px height

**Command Feedback Display:**
- Fixed top bar (z-index above content)
- Background: Semi-transparent white (rgba(255,255,255,0.95))
- Recognized text displayed in 14px with grey color
- Parsed intent shown in 18px bold #E30613 when confirmed
- Slide-in animation from top, auto-dismiss after 3 seconds

**Order/Inventory Lists:**
- Grouped card layout with edit/delete controls
- Quantity controls: Large +/- buttons (44px square) flanking quantity display
- Swipe-to-delete on mobile
- Running total displayed in sticky footer bar

**Export Buttons:**
- Secondary style: Outlined with #E30613 border, white background
- Icons: Download icon prefix, 14px text
- Grouped horizontally with 12px gap

**Navigation:**
- Bottom tab bar on mobile (fixed position)
- Icons with labels: Search, Orders, Inventory, Settings
- Active state: #E30613 color with 3px top border indicator
- Inactive: #666666 color

### E. Voice Feedback & States

**Visual Indicators:**
- Listening wave animation below microphone button
- Command text appears in real-time as spoken
- Intent confirmation with checkmark animation
- Error states with vibration (if supported) and red flash

**Animations:**
- Keep minimal and purposeful
- Microphone pulse: 1.2s ease-in-out infinite during listening
- Card entry: Subtle fade-in with 200ms duration
- Success confirmations: Scale bounce (0.95 to 1.05 to 1.0) over 300ms

## Mobile Optimization

**Touch Targets:**
- Minimum 44px for all interactive elements (buttons, list items, inputs)
- Spacing between touch targets: Minimum 8px
- Swipe gestures enabled for list management

**Responsive Breakpoints:**
- Mobile: < 640px (primary focus)
- Tablet: 640px - 1024px (optional enhancement)
- Desktop: > 1024px (maintain mobile-centric layout, max-width container)

**Performance:**
- Debounced voice input (300ms)
- Lazy load book results
- Optimize card rendering for lists > 20 items

## Accessibility

- High contrast maintained throughout (WCAG AA minimum)
- Voice feedback also shown visually
- Clear focus states with 2px #E30613 outline
- Screen reader announcements for voice command results
- Dark mode: Not required (retail environment with consistent lighting)