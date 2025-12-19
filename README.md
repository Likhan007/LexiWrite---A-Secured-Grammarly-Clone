# AI Grammar Assistant 🎯

## **Your Personal Writing Companion**

Transform your writing with an intelligent, AI-powered browser extension that provides real-time grammar checking and style suggestions across any website. Whether you're composing emails in Gmail, drafting documents in Google Docs, or posting on social media, this extension acts as your personal writing assistant, helping you communicate with clarity, confidence, and professionalism.

![Extension Icon](./public/icons/icon128.png)

### **What Makes It Special?**

Built with modern web technologies and powered by advanced AI, this extension delivers Grammarly-level functionality while giving you complete control. Unlike subscription-based alternatives, you use your **own OpenAI API key**, meaning you maintain full privacy, control your costs, and own your data. No monthly fees, no data mining, just pure writing assistance tailored to your needs.

### **Intelligent Error Detection**

The extension analyzes your text using GPT-4's advanced language understanding to identify and categorize five types of writing issues:
- **Spelling errors** - Catch typos before they slip through
- **Grammar mistakes** - Fix syntax and structural problems
- **Clarity issues** - Simplify confusing phrases
- **Style improvements** - Enhance your writing tone
- **Engagement suggestions** - Make your content more compelling

### **Cost-Effective & Smart**

With built-in debouncing, intelligent caching, and optimized prompts, the extension minimizes API calls to keep your costs incredibly low. Most users spend less than a dollar per month while enjoying premium-quality grammar checking.

### **Beautiful & Intuitive**

Featuring a modern glassmorphism design with smooth animations, errors are highlighted inline with color-coded underlines. Click any suggestion to view detailed explanations and apply fixes with a single click. The interface is non-intrusive, elegant, and designed to enhance your workflow without getting in the way.

### **Privacy-First Architecture**

Your API key stays local, your text is only sent to OpenAI for analysis, and no data is stored on third-party servers. You're in complete control of your writing data and privacy.

**Works everywhere. Costs pennies. Writes brilliantly.**

## ✨ Features

- **Real-time Grammar Checking** - Get instant feedback as you type
- **AI-Powered Suggestions** - Intelligent corrections using OpenAI GPT-4
- **Multiple Error Types** - Detect spelling, grammar, clarity, style, and engagement issues
- **Beautiful UI** - Glassmorphism design with smooth animations
- **One-Click Fixes** - Apply suggestions instantly
- **Cost-Optimized** - Smart caching and debouncing to minimize API costs
- **Works Everywhere** - Compatible with Gmail, Google Docs, Twitter, and any text input

## 🚀 Installation

### Prerequisites

- Node.js 16+ installed
- Google Chrome browser
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Setup Steps

1. **Clone or download this repository**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure your API key**
   
   Copy the example config file:
   ```bash
   copy src\config.example.js src\config.js
   ```
   
   Then edit `src\config.js` and replace `your-openai-api-key-here` with your actual OpenAI API key.

4. **Build the extension**
   ```bash
   npm run build
   ```

5. **Load in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project
   - The extension icon should appear in your toolbar!

## 🎨 Usage

1. **Enable the extension** - Click the extension icon and make sure it's toggled ON
2. **Start typing** - Click on any text field on any website
3. **Get suggestions** - Errors will be highlighted as you type
4. **Apply fixes** - Click on highlighted errors to see suggestions and apply fixes

## 🏗️ Architecture

```
├── src/
│   ├── background/
│   │   └── background.js       # Service worker for API calls
│   ├── content/
│   │   └── content.jsx          # Content script for text monitoring
│   ├── popup/
│   │   ├── Popup.jsx            # Popup UI component
│   │   └── popup.css            # Popup styles
│   ├── utils/
│   │   ├── openai-client.js     # OpenAI API wrapper
│   │   ├── error-parser.js      # Error parsing utilities
│   │   └── debounce.js          # Debounce utility
│   ├── styles/
│   │   ├── global.css           # Global styles
│   │   └── content.css          # Content script styles
│   └── config.js                # API configuration (gitignored)
├── public/
│   ├── manifest.json            # Chrome extension manifest
│   ├── popup.html               # Popup HTML
│   └── icons/                   # Extension icons
├── vite.config.js               # Vite build configuration
└── package.json
```

## 💡 How It Works

1. **Text Monitoring** - Content script monitors all text inputs using MutationObserver
2. **Debounced Checking** - After you stop typing for 1.5s, text is sent for checking
3. **AI Analysis** - Background worker sends text to OpenAI GPT-4 with optimized prompts
4. **Error Display** - Errors are highlighted inline with tooltips
5. **Smart Caching** - Results are cached to avoid redundant API calls

## 🎯 Error Types

- **Spelling** (Red) - Typos and misspelled words
- **Grammar** (Blue) - Syntax and grammatical errors
- **Clarity** (Orange) - Confusing or unclear phrasing
- **Style** (Purple) - Writing style improvements
- **Engagement** (Green) - Suggestions for more engaging writing

## 💰 Cost Optimization

To keep API costs low, the extension:
- Uses `gpt-4o-mini` (cost-effective model)
- Debounces requests (waits 1.5s after typing stops)
- Caches results to avoid duplicate checks
- Limits text length to 5000 characters per check
- Clears old cache entries periodically

## 🛠️ Development

```bash
# Install dependencies
npm install

# Development mode (watch for changes)
npm run dev

# Build for production
npm run build
```

## 📝 Configuration

Edit `src/config.js` to customize:

- `OPENAI_API_KEY` - Your OpenAI API key
- `OPENAI_MODEL` - Model to use (default: `gpt-4o-mini`)
- `MAX_TOKENS` - Maximum response length
- `DEBOUNCE_DELAY` - Wait time before checking (ms)
- `MAX_TEXT_LENGTH` - Maximum text length to check

## 🔒 Privacy & Security

- Your API key is stored locally and never shared
- Text is only sent to OpenAI for analysis
- No data is stored on external servers
- `config.js` is gitignored to protect your API key

## 🐛 Troubleshooting

**Extension not working?**
- Make sure you've added your API key to `src/config.js`
- Rebuild the extension with `npm run build`
- Reload the extension in Chrome
- Check the console for errors (F12)

**API errors?**
- Verify your API key is correct
- Check your OpenAI account has credits
- Ensure you have access to the specified model

## 📄 License

MIT License - Feel free to use and modify!

## 🙏 Credits

Powered by [OpenAI](https://openai.com/) GPT-4 technology

---

Made with ❤️ for better writing
