# Discord Components V2 Conversion Roadmap

This document outlines the planned architecture, conversion strategy, and schedule for migrating the CHOR BAZARplace Discord embed notifications and bot panels into **Discord Components V2**.

---

## 1. Overview & Motivation

Discord is introducing **Components V2** (Layout Components) to replace and modernize legacy embeds. Components V2 provides:
- Native modular containers, sections, text displays, separators, and media galleries.
- Seamless integration of interactive elements (buttons, select menus) directly alongside content blocks rather than relegated to the bottom of the message.
- Superior responsiveness across desktop, web, iOS, and Android clients.
- Fine-grained accessibility controls and subtext markdown formatting (`-# subtext`).

---

## 2. When Will We Rewrite the Embeds to Components V2?

### Implementation Milestones & Triggers

| Phase | Milestone | Trigger Condition | Estimated Timing |
| :--- | :--- | :--- | :--- |
| **Phase 1 (Current)** | **Embeds + Custom Emojis + Thumbnails** | Full rich embed catalog + 34 custom emojis + ActionRow buttons. | Completed & Live |
| **Phase 2 (Preparation)** | **Adapter Layer Specification** | Prototype dual-mode helper in `lib/discord/adapter.ts` supporting both legacy `embeds` and layout `components`. | Next Minor Release |
| **Phase 3 (Rollout)** | **Full Components V2 Rewrite** | When Discord.js stabilizes Components V2 builders and Discord enables broad API support across all non-developer channels. | Target: Discord.js v15 / Discord API v11 General Availability |

---

## 3. Migration Mapping: Embeds ➔ Components V2

Here is how each legacy embed element maps to Components V2 structures:

| Legacy Embed Element | Components V2 Equivalent | Details |
| :--- | :--- | :--- |
| **Embed Title** | `Text Display Component` | `# Headline` or `**Title**` with custom emojis |
| **Embed Description** | `Text Display Component` | Body text and quote block formatting |
| **Color Accent Border** | `Container Component` | Accent border color defined on the outer container |
| **Embed Fields (3-column layout)** | `Section Component` with columns | Clean side-by-side display for Product, Price, Stock |
| **Thumbnail / Image** | `Media Gallery` or `Thumbnail Component` | Product images positioned inline or in a media frame |
| **Footer & Timestamp** | `Text Display Component` | Using Discord subtext syntax: `-# CHOR BAZARplace • <t:TIMESTAMP:R>` |
| **ActionRow (Buttons/Menus)** | `Section Accessories` or inline `ActionRow` | "Buy it now!", "View Order", "Open Ticket" attached directly to the section |

---

## 4. Architectural Implementation Strategy

### Step 1: Feature Flagging (`lib/discord/flags.ts`)
Introduce a configuration setting in `.env`:
```env
# Enable Components V2 for Discord notifications (false = legacy embeds, true = Components V2)
DISCORD_USE_COMPONENTS_V2=false
```

### Step 2: Unified Message Builder (`lib/discord/builder.ts`)
Create a transformer function that can produce either payload depending on the flag:
```ts
export function buildProductRestockMessage(params: RestockParams) {
  if (process.env.DISCORD_USE_COMPONENTS_V2 === "true") {
    return buildComponentsV2RestockPayload(params);
  }
  return buildLegacyEmbedRestockPayload(params);
}
```

### Step 3: Phased Cutover Order
1. **Restock Announcements (`notifyStockUpdated`)**: First candidate because it already combines embeds with a link button component.
2. **Purchase Receipts (`notifyPurchaseCompleted`)**: High-visibility transactional messages.
3. **Customer Reviews (`notifyReviewApproved`)**: Star rating card with verified badge.
4. **Interactive Ticket Panels (`/setup-panels`)**: Upgrades Support, Purchase, and Replacement ticket openers into rich layout containers.
5. **Level-Up DMs (`notifyLevelUp`)**: Level-up milestone celebration cards.

---

## 5. Summary of Current Status
- Product thumbnail images are now integrated as both `thumbnail` and `image` in all live notification embeds (`notifyPurchaseCompleted`, `notifyStockUpdated`, `notifyReviewApproved`).
- 34 custom Discord emojis are active across all bot modules and notification routes.
- This roadmap is filed and ready for execution when Discord Components V2 is enabled for production servers.
