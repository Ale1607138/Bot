const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");
const fs = require("fs");
const pino = require("pino");

const PREFIX = ".";
const VIDEO_PATH = "./v26044gc0000dbfsorvog65p6vltbg8g.MP4";

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("./auth_info");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" })
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (connection === "close") {
      const shouldReconnect =
        lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect) startBot();
    } else if (connection === "open") {
      console.log("Bot connesso e operativo!");
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;

    const jid = msg.key.remoteJid;
    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      "";

    if (!text.startsWith(PREFIX)) return;

    const args = text.slice(PREFIX.length).trim().split(/\s+/);
    const command = (args.shift() || "").toLowerCase();

    if (command === "ping") {
      await sock.sendMessage(jid, { text: "Pong! Il bot è vivo." }, { quoted: msg });
    } else if (command === "oreospooky") {
      if (!fs.existsSync(VIDEO_PATH)) {
        await sock.sendMessage(
          jid,
          { text: "Manca il file in ./media/V26044gc0000dbfsorvog65p6vltbg8g.MP4" },
          { quoted: msg }
        );
        return;
      }

      await sock.sendMessage(
        jid,
        {
          video: fs.readFileSync(VIDEO_PATH),
          caption: "Oreo Spooky!"
        },
        { quoted: msg }
      );
    }
  });
}

startBot();
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");
const fs = require("fs");
const pino = require("pino");

const PREFIX = ".";
const VIDEO_PATH = "./media/V26044gc0000dbfsorvog65p6vltbg8g.MP4";
const PHONE_NUMBER = process.env.PHONE_NUMBER || ""; // es. 393331234567 senza + o spazi

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("./auth_info");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" })
  });

  if (PHONE_NUMBER && !sock.authState.creds.registered) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(PHONE_NUMBER.replace(/\D/g, ""));
        console.log("PAIRING CODE WHATSAPP:", code);
      } catch (err) {
        console.error("Errore richiesta pairing code:", err);
      }
    }, 3000);
  }

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (connection === "close") {
      const shouldReconnect =
        lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log("Connessione chiusa, riconnessione:", shouldReconnect);
      if (shouldReconnect) startBot();
    } else if (connection === "open") {
      console.log("Bot connesso e operativo!");
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;

    const jid = msg.key.remoteJid;
    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      "";

    if (!text.startsWith(PREFIX)) return;

    const args = text.slice(PREFIX.length).trim().split(/\s+/);
    const command = (args.shift() || "").toLowerCase();

    if (command === "ping") {
      await sock.sendMessage(jid, { text: "Pong! Il bot è vivo." }, { quoted: msg });
    } else if (command === "oreospooky") {
      if (!fs.existsSync(VIDEO_PATH)) {
        await sock.sendMessage(
          jid,
          { text: "Manca il file in ./media/V26044gc0000dbfsorvog65p6vltbg8g.MP4" },
          { quoted: msg }
        );
        return;
      }

      await sock.sendMessage(
        jid,
        {
          video: fs.readFileSync(VIDEO_PATH),
          caption: "Oreo Spooky!"
        },
        { quoted: msg }
      );
    }
  });
}

startBot();

