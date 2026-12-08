<h1 align="center">💬 WhatsApp Clone</h1>

<p align="center">
  A modern WhatsApp Web-inspired chat application built using HTML, CSS and Vanilla JavaScript.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" />
  <img src="https://img.shields.io/badge/Status-Active-success?style=for-the-badge" />
</p>

---

## 🚀 About The Project

WhatsApp Clone is a web-based messaging interface inspired by WhatsApp Web.

It demonstrates frontend development skills using HTML, CSS and Vanilla JavaScript. It includes a demo OTP login, contact management, a messaging interface, an emoji picker, message actions, smooth animations and browser-based data persistence. No backend or Firebase is used.

**GitHub Repository:** https://github.com/iamaryan7/whatsApp-Clone

---

## ✨ Features

### 🔐 Authentication
- Phone number login with inline validation
- Demo OTP verification (random 6-digit code generated locally and shown on screen)
- OTP expiry (5 minutes), resend with 30-second cooldown, limited attempts
- Change phone number
- Login session persistence (survives refresh); logging out keeps your data

### 👥 Contact Management
- Add new contacts (name + number)
- Duplicate contacts are blocked (even with/without country code)
- Delete contacts with a confirmation dialog
- Option to keep or delete the chat history (kept history is restored if the number is added again)
- Search contacts

### 💬 Messaging
- Send text messages
- Delete individual messages
- Copy messages to clipboard with toast notifications
- Message timestamps
- WhatsApp-inspired chat bubbles

### 😀 Emoji Support
- Interactive emoji picker with multiple categories
- Select multiple emojis; they are inserted at the cursor
- Picker closes on outside click or `Esc`
- Send emoji messages

### 🔗 YouTube Link Support
- Automatically detects YouTube URLs and makes them clickable
- Supports `youtube.com/watch?v=`, `youtu.be/`, `youtube.com/shorts/`, live, embed, playlist and share links
- Opens videos in a **new browser tab** (`target="_blank" rel="noopener noreferrer"`)

### 💾 Data Persistence
- Contacts and messages saved using LocalStorage
- Chat history preserved
- Data restored after browser refresh
- Safe against corrupted or blocked browser storage

### 📱 Responsive & Smooth UI
- Desktop and mobile-friendly layout
- WhatsApp-inspired sidebar and chat screen
- Smooth animations (reduced automatically if the device prefers less motion)

---

## 🛠️ Tech Stack

| Technology   | Purpose                       |
|--------------|-------------------------------|
| HTML5        | Application structure         |
| CSS3         | Styling and responsive UI     |
| JavaScript   | Application functionality     |
| LocalStorage | Browser-based data storage    |
| SVG          | Icons and interface elements  |

---

## 📂 Project Structure

```text
whatsApp-Clone/
│
├── whatsapp_simple_clone/
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   └── public/        (identical mirror of the app)
│
└── README.md
```

---

## ⚙️ Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/iamaryan7/whatsApp-Clone.git
   ```
2. **Open the project**
   ```bash
   cd whatsApp-Clone
   ```
3. **Open in VS Code**
   ```bash
   code .
   ```
4. **Run the application**

   Right-click `index.html` → **Open with Live Server**, or simply open the HTML file in your browser.

---

## 🔑 Demo Login Instructions

1. Enter a valid phone number (8–15 digits, e.g. `+91 9876543210`).
2. Click **Continue**.
3. A demo OTP appears on the screen.
4. Enter the displayed OTP.
5. Click **Verify**.
6. Access the WhatsApp Clone dashboard.

> **Note:** This is a frontend demo. No actual SMS or WhatsApp messages are sent.

---

## 📚 Learning Resources

- **HTML5:** [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML) · [W3Schools](https://www.w3schools.com/html/)
- **CSS3:** [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS) · [W3Schools](https://www.w3schools.com/css/)
- **JavaScript:** [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript) · [javascript.info](https://javascript.info/)
- **LocalStorage:** [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- **Git & GitHub:** [GitHub Docs](https://docs.github.com/en) · [Git Docs](https://git-scm.com/doc)
- **VS Code:** [Docs](https://code.visualstudio.com/docs)

---

## 🔮 Future Improvements

- Real-time messaging
- User-to-user authentication
- Firebase or Node.js backend integration
- Image and document sharing
- Voice messages
- Online/offline status
- Typing indicators
- Group chat functionality
- Message delivery and read receipts
- Cloud-based chat synchronization

---

## ⚠️ Important Disclaimer

This project is created for educational and learning purposes.

It is an independent WhatsApp-inspired frontend project and is not affiliated with or endorsed by WhatsApp or Meta.

The current application uses local browser storage and demo OTP verification. It does not provide real WhatsApp messaging or SMS authentication.

---

## 👨‍💻 Developer

**Aryan Kale**

- GitHub: https://github.com/iamaryan7
- Portfolio: https://aryan-portfolio-green.vercel.app/
- Instagram: https://www.instagram.com/official_aryan_45k/

---

## ⭐ Support

If you like this project, consider giving it a ⭐ on GitHub!

<p align="center">Made with ❤️ by Aryan Kale</p>
