/**
 * Pterodactyl & Node.js Entry Point for CHOR BAZARplace Discord Bot
 * Works automatically with Pterodactyl's default `node index.js` startup command.
 */

const fs = require("fs");
const path = require("path");
const { spawn, execSync } = require("child_process");

console.log("==================================================");
console.log("⚡ Starting CHOR BAZARplace Discord Bot");
console.log("🌐 Website: https://solarnodebd.com");
console.log("==================================================");

// 1. Automatically load .env file if present
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  try {
    const envContent = fs.readFileSync(envPath, "utf8");
    let loadedCount = 0;
    for (const rawLine of envContent.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eqIdx = line.indexOf("=");
      if (eqIdx !== -1) {
        const key = line.slice(0, eqIdx).trim();
        let val = line.slice(eqIdx + 1).trim();
        // Remove enclosing quotes
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = val;
          loadedCount++;
        }
      }
    }
    console.log(`[Pterodactyl Loader] Loaded ${loadedCount} environment variables from .env`);
  } catch (err) {
    console.warn("[Pterodactyl Loader] Warning reading .env file:", err.message);
  }
} else {
  console.log("[Pterodactyl Loader] No .env file found in bot directory. Using panel environment variables.");
}

// 1.5 Automatically install dependencies if node_modules is missing
const discordModule = path.join(__dirname, "node_modules", "discord.js");
if (!fs.existsSync(discordModule)) {
  console.log("[Pterodactyl Loader] First run detected. Installing dependencies (npm install)...");
  try {
    execSync("npm install --production=false", { stdio: "inherit", cwd: __dirname });
    console.log("[Pterodactyl Loader] Dependencies installed successfully.");
  } catch (err) {
    console.error("[Pterodactyl Loader] Failed to auto-install dependencies:", err.message);
  }
}

// 2. Verify Prisma Client generation
const prismaClientDir = path.join(__dirname, "node_modules", ".prisma", "client");
if (!fs.existsSync(prismaClientDir)) {
  console.log("[Pterodactyl Loader] Generating Prisma Client...");
  try {
    execSync("npx prisma generate", { stdio: "inherit", cwd: __dirname });
    console.log("[Pterodactyl Loader] Prisma Client generated successfully.");
  } catch (err) {
    console.warn("[Pterodactyl Loader] Note: Could not auto-run prisma generate:", err.message);
  }
}

// 3. Find tsx binary or run via node flag
const targetScript = path.join(__dirname, "index.ts");
const tsxBin = path.join(__dirname, "node_modules", "tsx", "dist", "cli.mjs");

let child;
if (fs.existsSync(tsxBin)) {
  child = spawn(process.execPath, [tsxBin, targetScript], {
    stdio: "inherit",
    env: process.env,
    cwd: __dirname,
  });
} else {
  child = spawn(process.execPath, ["--import=tsx", targetScript], {
    stdio: "inherit",
    env: process.env,
    cwd: __dirname,
  });
}

// 4. Relay termination signals from Pterodactyl (Stop / Restart button)
process.on("SIGINT", () => {
  if (child) child.kill("SIGINT");
});

process.on("SIGTERM", () => {
  if (child) child.kill("SIGTERM");
});

child.on("exit", (code, signal) => {
  if (signal) {
    console.log(`[Bot] Exited with signal: ${signal}`);
  } else {
    console.log(`[Bot] Exited with code: ${code}`);
  }
  process.exit(code || 0);
});

child.on("error", (err) => {
  console.error("[Pterodactyl Loader Fatal Error]:", err);
  process.exit(1);
});

