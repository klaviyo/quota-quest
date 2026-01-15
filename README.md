# 🚀 QUOTA QUEST: Escape to Austin

An educational sales training game for the Klaviyo GTM Kickoff! Master prospecting, value positioning, and objection handling to escape the office and reach the space-themed event in Austin.

## 🎮 Game Overview

**Objective:** Navigate through 8 levels of the office, answering prospect questions correctly to escape and reach the GTM Kickoff in Austin.

**Gameplay:**
- Answer real sales scenarios based on the Service Sales Playbook
- Responses are graded 0-100 by AI
- Score 80+ to pass each level
- Master all 8 levels to win!

**Style:** Retro 1980s terminal aesthetic with green-on-black text, scanlines, and ASCII art.

## 📁 Project Structure

```
quota-quest/
├── index.html          # Main game interface
├── styles.css          # Retro 1980s styling
├── game.js            # Game logic and state management
├── levels.js          # 8 levels from sales playbook
├── server/
│   ├── package.json   # Server dependencies
│   ├── server.js      # Express server with AI grading
│   └── .env.example   # Environment variables template
├── .gitignore
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- An OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Installation

1. **Clone or navigate to the project:**
   ```bash
   cd quota-quest
   ```

2. **Install server dependencies:**
   ```bash
   cd server
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your OpenAI API key:
   ```
   OPENAI_API_KEY=your_api_key_here
   PORT=3000
   ```

4. **Start the server:**
   ```bash
   npm start
   ```

   The server will run on `http://localhost:3000`

5. **Open the game:**
   Open `index.html` in your browser, or if you want to serve it:
   ```bash
   cd ..
   python3 -m http.server 8000
   ```
   Then visit `http://localhost:8000`

## 🎯 Game Levels

The game includes 8 levels covering:

1. **Discovery - WISMO Volume** (Break Room)
2. **Discovery - Workflow Friction** (Copy Room)
3. **Value Positioning - Gorgias** (Hallway)
4. **Value Positioning - Zendesk** (Conference Room)
5. **Objection - AI Hallucination** (CEO's Office)
6. **Objection - Pricing** (Finance Department)
7. **Objection - Migration Timing** (Near the Exit)
8. **Objection - Phone Support** (The Exit Door)

## 🛠️ Technical Details

### Frontend
- **Pure HTML/CSS/JavaScript** - No frameworks needed
- **VT323 Font** - Authentic retro terminal look
- **Modular design** - Easy to add more levels

### Backend
- **Express.js** - Lightweight API server
- **OpenAI API (GPT-4o-mini)** - Intelligent response grading at low cost
- **CORS enabled** - Works with local file serving

### AI Grading
The grading system evaluates responses on:
- Key concept capture
- Positioning techniques
- Sales professionalism
- Pain point addressing

Passing score: **80/100**

## 🎨 Customization

### Adding New Levels

Edit `levels.js` and add a new level object:

```javascript
{
  id: 9,
  title: "Level 9: Your Title",
  location: "YOUR LOCATION",
  category: "Discovery/Positioning/Objection",
  prospectName: "Prospect Name",
  prospectDialogue: "What they say...",
  question: "Your challenge...",
  referenceAnswer: "The ideal answer...",
  hint: "Helpful hint...",
  passingScore: 80
}
```

### Changing the Theme

Modify CSS variables in `styles.css`:

```css
:root {
  --primary-color: #00ff41;    /* Main text color */
  --bg-color: #000;            /* Background */
  --error-color: #ff0040;      /* Failure state */
  --warning-color: #ffaa00;    /* Warnings/hints */
}
```

### Adjusting Difficulty

Change the `passingScore` in individual levels (default: 80)

## 🔧 Troubleshooting

### "Error connecting to grading server"
- Make sure the server is running on port 3000
- Check that `OPENAI_API_KEY` is set in `.env`
- Verify CORS is enabled if running from a different origin

### Grading seems too strict/lenient
- The AI grading can be adjusted in `server/server.js`
- Modify the grading prompt to emphasize different criteria
- Adjust the `passingScore` per level

### Styles look wrong
- Ensure `styles.css` is in the same directory as `index.html`
- Clear browser cache
- Check browser console for errors

## 📝 Development Notes

### For v1 (Current)
- ✅ No user authentication
- ✅ Client-side game state
- ✅ AI-powered grading
- ✅ 8 levels from playbook

### Future Enhancements (v2+)
- User authentication and profiles
- Score leaderboards
- Multiplayer mode
- More level categories
- Save/resume progress
- Analytics dashboard

## 🚀 Deployment

### Option 1: Static Hosting (Frontend)
Deploy the frontend files to:
- GitHub Pages
- Netlify
- Vercel

### Option 2: Full Stack
Deploy the server to:
- Heroku
- Railway
- DigitalOcean

Update `API_URL` in `game.js` to point to your production server.

## 📄 License

Internal use for Klaviyo GTM Kickoff 2024

## 🤝 Contributing

This is an internal training tool. For suggestions or improvements, contact the GTM team.

---

**Ready to escape the office? Start your quest now!** 🚀
