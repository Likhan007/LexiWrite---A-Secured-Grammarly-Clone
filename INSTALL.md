# Quick Start Guide - AI Grammar Assistant

## 🚀 Installation (2 Minutes)

### Step 1: Load Extension in Chrome

1. Open Chrome browser
2. Navigate to: `chrome://extensions/`
3. Enable **"Developer mode"** (toggle in top-right corner)
4. Click **"Load unpacked"** button
5. Browse to and select: `c:\Users\iftek\Desktop\Projects\Grammerly Clone\dist`
6. Extension loads immediately! 🎉

### Step 2: Verify Installation

- Look for the extension icon in your Chrome toolbar
- It should show a checkmark icon with purple gradient
- Click it to see the beautiful popup UI

### Step 3: Test It Out!

1. Go to **gmail.com** and click "Compose"
2. Type some text with intentional errors:
   ```
   This are a test sentense with erors and bad grammer.
   ```
3. Wait 1-2 seconds after typing
4. See "Checking grammar..." indicator appear
5. Errors get highlighted!
6. Click an error to see suggestion
7. Click "Apply Fix" to correct it ✨

## 💡 Usage Tips

- **Toggle On/Off**: Click extension icon → toggle switch
- **Works Everywhere**: Gmail, Google Docs, Twitter, any text field
- **Debounced**: Waits 1.5s after you stop typing before checking
- **Cached**: Won't re-check identical text

## ⚙️ Settings

All settings in `src\config.js`:
- `DEBOUNCE_DELAY`: 1500ms (how long to wait after typing)
- `MAX_TEXT_LENGTH`: 5000 characters (cost control)
- `OPENAI_MODEL`: gpt-4o-mini (cost-effective)

## 🎨 What to Expect

**Error Colors:**
- 🔴 Red underline = Spelling error
- 🔵 Blue underline = Grammar error  
- 🟠 Orange underline = Clarity issue
- 🟣 Purple underline = Style suggestion
- 🟢 Green underline = Engagement tip

**UI Features:**
- Glassmorphism tooltips
- Smooth animations
- One-click fixes
- Loading indicators

## 📊 Monitor API Usage

Your OpenAI API key is: `sk-proj-ac_G3Z6PmqJ...`

Check usage at: https://platform.openai.com/usage

The extension is optimized to minimize costs with:
- Smart caching
- Debounced requests
- Text length limits
- Efficient model (gpt-4o-mini)

## 🐛 Troubleshooting

**No errors showing?**
- Wait 2-3 seconds after typing
- Check extension is enabled (popup toggle ON)
- Look for "Checking grammar..." indicator
- Open DevTools (F12) → Console tab for error messages

**Extension not loading?**
- Make sure you selected the `dist` folder, not the root
- Try refreshing the extensions page
- Check manifest.json is in dist folder

**API errors?**
- Verify API key in `src\config.js`
- Check OpenAI account has credits
- Model gpt-4o-mini must be available

## 🎯 Next Steps

1. ✅ **Load extension** (chrome://extensions/)
2. ✅ **Test on Gmail** or any website
3. ✅ **Enjoy AI-powered writing assistance!**

---

**Project Location:** `c:\Users\iftek\Desktop\Projects\Grammerly Clone`  
**Ready to Load:** `c:\Users\iftek\Desktop\Projects\Grammerly Clone\dist`

Have fun writing better! ✨
