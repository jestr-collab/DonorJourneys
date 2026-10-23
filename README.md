# Donor Journeys

Interactive donor giving-trajectory viewer for Curebound. Password-protected:
`index.html` only ships encrypted data (`journeys.enc.json`), decrypted
client-side in the browser with Web Crypto (PBKDF2 + AES-GCM) after the
correct password is entered. No donor data is readable without it, even by
inspecting the page source or the file on GitHub.

## Updating the data

1. Regenerate `journeys.json` from the latest opportunity export (see the
   `build_data.py` script in the main `cureboundML` project, not included
   here since it touches raw export data).
2. Re-encrypt it with the same password:
   ```
   node encrypt.js 'YOUR_PASSWORD_HERE'
   ```
3. Commit and push the new `journeys.enc.json`. `journeys.json` itself is
   gitignored and should never be committed.

## Changing the password

Just re-run `encrypt.js` with a new password and push the resulting
`journeys.enc.json`. Anyone who knew the old password will need the new one.
