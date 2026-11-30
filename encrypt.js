// Encrypts the site's private data with the same Web Crypto primitives
// (PBKDF2 + AES-GCM) the browser uses to decrypt it client-side:
//   journeys.json        -> journeys.enc.json  (Donor Journeys chart data)
//   winback_report.html  -> report.enc.json    (win-back report, if present)
// Run: node encrypt.js <password>
const fs = require("fs");

async function encryptFile(password, input, output) {
  if (!fs.existsSync(input)) {
    console.log(`skipped ${input} (not found)`);
    return;
  }
  const plaintext = fs.readFileSync(input, "utf8");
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

  fs.writeFileSync(output, JSON.stringify(out));
  console.log(`wrote ${output},`, Buffer.from(ciphertext).length, "bytes ciphertext");
}

async function main() {
  const password = process.argv[2];
  if (!password) {
    console.error("usage: node encrypt.js <password>");
    process.exit(1);
  }
  await encryptFile(password, "journeys.json", "journeys.enc.json");
  await encryptFile(password, "winback_report.html", "report.enc.json");
}

main();
