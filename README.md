# Clockulator - Time Until Event

A progressive web app designed to help people with developmental disabilities understand how much time remains until an event.

## Features

- **Analog Clock Interface**: Touch anywhere on the clock face to set the event time
- **Digital Spinners**: Price is Right style spinning wheels for hour, minute, and AM/PM selection
- **Real-time Countdown**: Shows hours and minutes remaining until the event
- **PWA Support**: Can be installed on iPhone as a standalone app

## Setup Instructions

### 1. Generate App Icons

The app needs icon files for PWA installation. You can create these from the included `icon.svg` file:

**Option A: Using an online tool**
1. Open `icon.svg` in a browser
2. Take a screenshot or use an online SVG to PNG converter
3. Create two PNG files:
   - `icon-192.png` (192x192 pixels)
   - `icon-512.png` (512x512 pixels)

**Option B: Using ImageMagick (if installed)**
```bash
convert -background none icon.svg -resize 192x192 icon-192.png
convert -background none icon.svg -resize 512x512 icon-512.png
```

**Option C: Using Node.js (if installed)**
```bash
npm install -g sharp-cli
sharp -i icon.svg -o icon-192.png resize 192 192
sharp -i icon.svg -o icon-512.png resize 512 512
```

### 2. Serve the App

The app needs to be served over HTTPS for PWA features to work. Options include:

**Local Development:**
```bash
# Using Python 3
python3 -m http.server 8000

# Using Node.js http-server
npx http-server -p 8000
```

**For iPhone Testing:**
You'll need to serve over HTTPS. Options:
- Use a service like [ngrok](https://ngrok.com/): `ngrok http 8000`
- Deploy to a free hosting service (GitHub Pages, Netlify, Vercel, etc.)

### 3. Install on iPhone

1. Open the app URL in Safari on your iPhone
2. Tap the Share button (square with arrow pointing up)
3. Scroll down and tap "Add to Home Screen"
4. Tap "Add" in the top right corner
5. The app will appear on your home screen like a native app

## How to Use

1. **View Current Time**: The current time is displayed at the top
2. **Set Event Time**:
   - Use the Analog Clock tab to touch/tap on the clock face
   - Or use the Digital Spinners tab to drag/swipe the wheels
3. **View Countdown**: The time remaining until your event updates in real-time

## Accessibility Features

- Large, easy-to-read text
- High contrast colors
- Touch-friendly interface
- Simple, focused design
- Respects reduced motion preferences

## Browser Support

- iOS Safari 11.3+ (for PWA features)
- Chrome, Firefox, Safari, Edge (latest versions)

## Files

- `index.html` - Main app structure
- `styles.css` - Visual styling and layout
- `app.js` - App functionality and logic
- `manifest.json` - PWA configuration
- `service-worker.js` - Offline support
- `icon.svg` - App icon source file

## Customization

You can customize colors by editing the CSS variables in `styles.css`:
- Primary color: `#667eea`
- Secondary color: `#764ba2`

## License

Free to use and modify for personal or educational purposes.
