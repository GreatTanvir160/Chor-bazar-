/**
 * Custom Discord Emojis configured for CHOR BAZARplace Discord Server
 */
export const DISCORD_EMOJIS = {
  wifi: "<:18:1549848457714606280>",
  logo: "<:emoji_50:1550033121741643816>",
  delete: "<:emoji_49:1550032672879808583>",
  creditCard: "<:emoji_43:1550032147837091870>",
  card: "<:emoji_43:1550032147837091870>",
  message: "<:40:1549848628506525846>",
  question: "<:emoji_45:1550032305551048704>",
  quesmark: "<:emoji_45:1550032305551048704>",
  nagad: "<:emoji_38:1550031241233830030>",
  timeout: "<:54:1549856598862864455>",
  internet: "<:22:1549848475217174579>",
  announce: "<:emoji_39:1550031338214662226>",
  price: "<:emoji_46:1550032468315209748>",
  discord: "<:52:1549856912936411247>",
  binance: "<:emoji_38:1550031754188955748>",
  bkash: "<:emoji_36:1550031074602778704>",
  product: "<:55:1549856883890856048>",
  file: "<:55:1549856883890856048>",
  monitor: "<:emoji_37:1550031161940516946>",
  like: "<:56:1549857001612255352>",
  rocket: "<:emoji_39:1550031868705902632>",
  cart: "<:emoji_40:1550031552702849064>",
  verified: "<:emoji_44:1550032205273763951>",
  tick: "<:emoji_44:1550032205273763951>",
  up: "<:42:1549848662820257822>",
  down: "<:41:1549848654624591892>",
  bellow: "<:41:1549848654624591892>",
  right: "<:43:1549848673611948152>",
  left: "<:44:1549848688581410827>",
  giveaway: "<:emoji_42:1550032067625099314>",
  gift: "<:emoji_42:1550032067625099314>",
  dollar: "<:emoji_40:1550031413221261344>",
  usd: "<:emoji_40:1550031413221261344>",
  link: "<:38:1549848611519733770>",
  alert: "<:34:1549848582876565564>",
  warning: "<:34:1549848582876565564>",
  key: "<:33:1549848573787635753>",
  ticket: "<:31:1549848547015528500>",
  light: "<:30:1549848539683881011>",
  server: "<:5_:1549848393541619903>",
  transcript: "<:37:1549848600295641219>",
  ethereum: "<:emoji_47:1550032605632528465>",
  error: "<:emoji_49:1550032672879808583>",
  application: "<:emoji_37:1550031161940516946>",
} as const;

/**
 * Raw emoji ID / identifier for Discord.js buttons and components
 */
export const DISCORD_EMOJI_PARTS = {
  ticket: { name: "31", id: "1549848547015528500" },
  cart: { name: "emoji_40", id: "1550031552702849064" },
  gift: { name: "emoji_42", id: "1550032067625099314" },
  delete: { name: "emoji_49", id: "1550032672879808583" },
  transcript: { name: "37", id: "1549848600295641219" },
  verified: { name: "emoji_44", id: "1550032205273763951" },
  link: { name: "38", id: "1549848611519733770" },
} as const;

/**
 * Returns payment method emoji based on method string
 */
export function getPaymentMethodEmoji(method?: string | null): string {
  if (!method) return DISCORD_EMOJIS.creditCard;
  const m = method.toLowerCase();
  if (m.includes("bkash")) return DISCORD_EMOJIS.bkash;
  if (m.includes("nagad")) return DISCORD_EMOJIS.nagad;
  if (m.includes("binance")) return DISCORD_EMOJIS.binance;
  if (m.includes("tebex")) return DISCORD_EMOJIS.cart;
  if (m.includes("eth") || m.includes("ethereum")) return DISCORD_EMOJIS.ethereum;
  if (m.includes("balance") || m.includes("credit")) return DISCORD_EMOJIS.dollar;
  return DISCORD_EMOJIS.creditCard;
}

export const emoji = DISCORD_EMOJIS;
