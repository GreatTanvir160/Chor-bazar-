# 🤖 CHOR BAZARplace Discord Bot (`solarnodebd.com`)

The complete Discord Bot integration system for **CHOR BAZARplace** ([solarnodebd.com](https://solarnodebd.com)).

This bot connects 2-way with the Next.js e-commerce website and Supabase database, providing:
- 🎫 **Components V2 Ticket Support System** (Purchase, Support, and Replacement warranty claims with modal inputs, automated transcripts & user DMs).
- 🧾 **Instant Invoice Verification** (`/invoice`) with delivery credentials lookup.
- 🔄 **Account Linking** (`/link` & Web OAuth2) connecting Discord members to website customer profiles.
- 🏆 **Dynamic Profile Cards & Level Roles** (`/profile`, `$profile`) showing rank, level, total spend, and auto-syncing milestone Discord roles (Level 1–100).
- ⚡ **Automated Restock Feed** (`/restock`) with 3-column variant table and instant buy buttons.
- 📢 **Real-Time Purchase & Review Alerts** automatically broadcasted when orders complete on the website.

---

## 🛠️ Required Discord Developer Portal Setup

1. Go to **[Discord Developer Portal](https://discord.com/developers/applications)**.
2. Select your application (Application ID: `1549838918872989706`).
3. Click **Bot** on the left sidebar:
   - Scroll down to **Privileged Gateway Intents**:
     - ✅ **Server Members Intent** (Must be ON for role sync & member lookups)
     - ✅ **Message Content Intent** (Must be ON for `$profile` text command)
4. Click **OAuth2** -> **URL Generator**:
   - Scopes: `bot`, `applications.commands`
   - Bot Permissions: `Administrator` (or `Manage Roles`, `Manage Channels`, `Send Messages`, `Embed Links`, `Attach Files`, `Read Message History`, `Use External Emojis`)
   - Copy the generated URL and open it in your browser to invite the bot to your Discord server.
   - **Important:** Ensure the Bot's role in your Discord Server Settings -> Roles is dragged **above** the milestone level roles so it has permission to assign them to members.

---

## 🚀 How to Host the Bot

### 🦖 Option 1: Pterodactyl Panel Hosting (Most Common)

If your host uses the **Pterodactyl** game/app panel:

1. **Egg Selection**:
   - Create or select a **Node.js** server (Node 18, 20, or 22).

2. **Upload Files**:
   - In Pterodactyl **File Manager**, upload all files from the `bot/` folder:
     - `index.js` *(Main Pterodactyl entry point)*
     - `index.ts`
     - `package.json`
     - `handlers/`
     - `lib/`
     - `prisma/`
   - *(Tip: You can zip the contents of the `bot` folder and use the "Unarchive" button in Pterodactyl).*

3. **Configure Environment Variables (`.env`)**:
   - In Pterodactyl File Manager, create a new file named `.env`.
   - Copy the contents of `.env.example` into it and fill in:
     - `DISCORD_BOT_TOKEN`
     - `DATABASE_URL` *(Your Supabase connection string)*
     - `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_GUILD_ID`
     - Your role & channel IDs.

4. **Startup Settings**:
   - In the **Startup** tab:
     - **Main File / Startup File**: `index.js` (or leave default `node index.js`).

5. **Start Server**:
   - Click the **Console** tab and press **Start**.
   - The panel will install packages, generate the Prisma schema, and output:
     ```
     ==================================================
     ⚡ Starting CHOR BAZARplace Discord Bot
     🌐 Website: https://solarnodebd.com
     ==================================================
     [DISCORD BOT] Logged in as SolarMarket#0000
     [Bot] Registering 12 application (/) commands...
     [Bot] Successfully registered slash commands.
     ```

---

### 💻 Option 2: VPS (Ubuntu / Debian) with PM2

1. SSH into your VPS:
   ```bash
   sudo apt update && sudo apt install -y nodejs npm git
   sudo npm install -g pm2
   ```

2. Clone your repository:
   ```bash
   git clone https://github.com/habibi2717/solarmarket.git
   cd solarmarket/bot
   ```

3. Configure your environment variables:
   ```bash
   cp .env.example .env
   nano .env
   ```
   *(Fill in your `DISCORD_BOT_TOKEN`, `DATABASE_URL`, and other IDs from `.env.example`)*

4. Install dependencies and start with PM2:
   ```bash
   npm install
   npx prisma generate
   pm2 start npm --name "solarnode-bot" -- run start
   pm2 save
   pm2 startup
   ```

To view logs:
```bash
pm2 logs solarnode-bot
```

---

### Option 2: Railway / Render (Cloud Hosting)

1. Create a new service on **[Railway](https://railway.app)** or **[Render](https://render.com)** connected to your GitHub repo `habibi2717/solarmarket`.
2. Set the **Root Directory** to `bot` (or leave as root and run `npm run bot`).
3. Set the **Build Command**:
   ```bash
   npm install && npx prisma generate
   ```
4. Set the **Start Command**:
   ```bash
   npm start
   ```
5. Add all Environment Variables from `bot/.env.example` in the Railway/Render dashboard.

---

### Option 3: Docker

Build and run using the included `Dockerfile`:

```bash
cd bot
docker build -t solar-discord-bot .
docker run -d --name solar-bot --env-file .env solar-discord-bot
```

---

## 📋 Slash Commands Reference

| Command | Permissions | Description |
|---|---|---|
| `/setup-panels` | Admin | Deploys the master Components V2 ticket panel to the support channel. |
| `/invoice` | Admin / Staff | Prompts modal to verify invoice ID, view buyer details & replacement eligibility. |
| `/restock <product>` | Admin | Broadcasts restock table with formatted pricing and "Buy Now" button. |
| `/profile [user]` | Public | Displays member rank, level, total spent, and past order history. |
| `$profile` | Public | Text command alternative for `/profile`. |
| `/link` | Public | Checks account link status with direct button to connect web account. |
| `/sync-roles` | Admin | Scans all linked members and bulk-assigns their level milestone roles. |
| `/credit-give <user> <amount>` | Admin | Instantly adds wallet balance to a user's web account. |
| `/close [reason]` | Staff / Creator | Closes the current ticket and archives the transcript to logs channel & DM. |
| `/claim` | Staff | Assigns ticket to staff member and adds claiming badge to channel. |
| `/add <user>` | Staff | Adds a member to an active ticket channel. |
| `/remove <user>` | Staff | Removes a member from an active ticket channel. |
| `/delete` | Admin | Instantly deletes the ticket channel. |

---

## 🔗 How 2-Way Connection Works with the Web

1. **Discord OAuth2 Login & Linking**:
   - Users visit `https://solarnodebd.com/login` or `https://solarnodebd.com/dashboard/settings` and click **"Connect Discord"**.
   - Their Discord account is saved in the database (`Account` and `StoreCustomer` tables).
2. **Real-time Webhook Notifications**:
   - When a purchase is completed on `solarnodebd.com` (via bKash, Nagad, Crypto, or Balance), the web server sends an embed to `DISCORD_PURCHASE_CHANNEL_ID` and automatically DMs the customer with invoice details.
   - When a product is updated in the admin panel, restock notices are fired to `DISCORD_STOCK_CHANNEL_ID`.
   - Customer XP and Level are updated automatically on every order, and the bot updates their milestone Discord role in real-time.
3. **Warranty & Replacement**:
   - Users open a replacement ticket via the panel dropdown or button.
   - They submit their invoice number, which verifies against the database via `/api/discord/replacement/check`.
   - Support staff can click **Approve Replacement** directly in Discord, creating an approved warranty replacement record in the store database.

