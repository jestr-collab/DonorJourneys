// Encrypts journeys.json into journeys.enc.json using the same Web Crypto
// primitives (PBKDF2 + AES-GCM) the browser will use to decrypt it client-side.
// Run: node encrypt.js <password>
const fs = require("fs");

async function main() {
  const password = process.argv[2];
  if (!password) {
    console.error("usage: node encrypt.js <password>");
    process.exit(1);
  }

  const plaintext = fs.readFileSync("journeys.json", "utf8");
  const enc = new TextEncoder();

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const iterations = 250000;

  const baseKey = await crypto.subtle.importKey(
    "raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"]
  );

  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv }, key, enc.encode(plaintext)
  );

  const out = {
    v: 1,
    iterations,
    salt: Buffer.from(salt).toString("base64"),
    iv: Buffer.from(iv).toString("base64"),
    ciphertext: Buffer.from(ciphertext).toString("base64"),
  };

  fs.writeFileSync("journeys.enc.json", JSON.stringify(out));
  console.log("wrote journeys.enc.json,", Buffer.from(ciphertext).length, "bytes ciphertext");
}

main();
