# Simple WhatsApp-Inspired Clone

A front-end demo made with only HTML, CSS and vanilla JavaScript (no build step, no backend).

## Run with VS Code Live Server
1. Extract the ZIP and open the folder in VS Code.
2. Right-click `index.html` → **Open with Live Server** (install the "Live Server" extension first if needed).
3. Enter any phone number (8–15 digits, e.g. `+91 9876543210`), press **Continue**, then type the demo code shown on screen and press **Verify**.
4. Click **＋** to add a contact, then click it to chat.

Opening `index.html` directly in a browser also works. `public/` is an identical mirror of the app, so either entry point runs the same code.

## Features
- Phone-number login with a **fake OTP**: a random 6-digit code is generated locally and shown on screen as a demo SMS (5-min expiry, 30 s resend, 5 attempts). No SMS, no Firebase, no backend. Session survives refresh; Log out keeps your contacts and chats
- Add contacts (name + number); duplicates are blocked (also with/without country code)
- Delete a contact from the chat header or the 🗑 on the contact row — confirmation dialog with a choice to also delete the chat history (if you keep it, it returns when you add the same number again)
- Send messages; **copy** and **delete** any single message (hover a bubble; always visible on touch screens); toast notifications
- YouTube links (`youtube.com/watch?v=`, `youtu.be/`, `/shorts/`, `/live/`, `/embed/`, playlists, share links with `?si=`) become clickable and open in a **new tab** (`target="_blank" rel="noopener noreferrer"`)
- Emoji picker (6 categories); pick several emojis, they land at the cursor in the message box; closes on outside click or Esc
- Everything is saved in the browser's localStorage (`wa_clone_user`, `wa_clone_contacts`, `wa_clone_messages`)

## Not included
Firebase/backend, real SMS/OTP delivery, real messaging between devices, AI features. Messages are local to this browser.
