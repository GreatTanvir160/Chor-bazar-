# Discord Components V2 Migration Roadmap & Architecture Plan

## Overview
This document tracks the planned rewrite of the CHOR BAZARplace Discord messaging system from traditional Embeds (`DiscordEmbed` / `EmbedBuilder`) to **Discord Components V2** (Layout Components / Section & Container architecture).

---

## 📅 When Will the Rewrite Happen?

The conversion will take place in **Phase 2** of the bot evolution:
1. **Trigger Condition**: Upon user instruction or when Discord API v10/v11 Layout Components reach general availability in stable `discord.js`.
2. **Execution Timing**: Scheduled right after current live production testing of the database & ticket workflows.

---

## 🎯 Scope of Components V2 Conversion

### 1. Stock Restock Announcements (`lib/discord/notify.ts`)
- **Current**: Standard 3-column embed using markdown code blocks and a single link button.
- **Components V2 Upgrade**:
  - Native **Container Component** holding product image header.
  - **Section Components** for each variant displaying Name, Price, and Stock with inline accessories.
  - Primary **Action Button** ("Buy it now! ↗") anchored to the container header.

### 2. Purchase Completed Notifications (`lib/discord/notify.ts`)
- **Current**: Single embed with 6 inline fields.
- **Components V2 Upgrade**:
  - **Header Section** with custom cart `<:emoji_40:1550031552702849064>` and customer details.
  - **Container Block** grouping itemized products and payment gateway icons (Bkash, Nagad, Binance, Ethereum, Card).
  - **Rewards Banner** displaying earned XP and tier badge.

### 3. Ticket Interactive Panels (`bot/handlers/tickets.ts`)
- **Current**: Standard embeds with separate ActionRows at the bottom.
- **Components V2 Upgrade**:
  - Integrated **Sections with Action Accessories**: Button placed alongside description text.
  - Support, Sales, and Warranty replacement displayed within unified responsive containers.

### 4. User Profile & Loyalty Card (`bot/handlers/profile.ts`)
- **Current**: Embed referencing attached image `attachment://rank-card.png`.
- **Components V2 Upgrade**:
  - **Media Gallery Container** with generated rank card.
  - Interactive **Quick Actions Row**: "View Order History", "Refresh Stats", "My Invoices".
  - Clean modular sections for Total Spent, Orders, and Next Level XP.

### 5. Invoice & Warranty Verification (`bot/handlers/invoice.ts` & `bot/handlers/replace.ts`)
- **Current**: Embed listing customer details, payment info, deliverables, and replacement status.
- **Components V2 Upgrade**:
  - **Secured Credential Container**: Deliverables and license keys in copyable text containers.
  - Direct staff action buttons ("Approve Claim", "Reject Claim", "Issue Refund") embedded in the claim section.

---

## 🛠️ Technical Migration Checklist
- [x] Create multipart attachment & Components V2 JSON support in `lib/discord/rest.ts`.
- [x] Migrate `notifyStockUpdated` to container/section layout with attachment thumbnail.
- [x] Migrate `notifyPurchaseCompleted` to container/section layout.
- [x] Migrate `notifyReviewApproved` to container/section layout.
- [ ] Update bot handlers (`tickets.ts`, `profile.ts`, `invoice.ts`, `replace.ts`).
- [ ] Verify fallback compatibility for older mobile Discord clients.
