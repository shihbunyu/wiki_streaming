# Wikimedia Recent Changes Dashboard

A real-time dashboard that visualizes live changes happening across all Wikimedia projects (Wikipedia, Wikidata, Wikimedia Commons, etc.).

## Features

- 📊 **Real-time Statistics**: Track total events, edits, bot actions, and events per minute
- 🌍 **Top Active Wikis**: See which Wikimedia sites are most active
- 👥 **Top Contributors**: View the most active users in real-time
- 📝 **Live Feed**: Watch recent changes as they happen with detailed information
- ⚙️ **Controls**: Pause the stream, clear the feed, and filter bot actions
- 🎨 **Beautiful UI**: Modern, responsive design with smooth animations

## How to Use

1. Open `index.html` in a modern web browser
2. The dashboard will automatically connect to the Wikimedia event stream
3. Watch real-time updates appear on your screen!

### Controls

- **Pause/Resume**: Stop or resume receiving updates from the stream
- **Clear**: Clear the recent changes list
- **Hide Bot Actions**: Toggle to show/hide automated bot edits

## Technical Details

- **Data Source**: `https://stream.wikimedia.org/v2/stream/recentchange`
- **Technology**: Pure HTML, CSS, and JavaScript (no dependencies!)
- **API**: Server-Sent Events (EventSource)

## Files

- `index.html` - Main HTML structure
- `app.js` - JavaScript logic for stream processing and UI updates
- `styles.css` - Modern CSS styling
- `README.md` - This file

## Browser Compatibility

Works on all modern browsers that support EventSource API:
- Chrome/Edge
- Firefox
- Safari
- Opera

## About the Data

The stream provides real-time information about:
- Page edits
- New page creations
- Log events (deletions, moves, etc.)
- Category changes
- And more!

Each event includes:
- Page title and URL
- User who made the change
- Timestamp
- Change type
- Edit summary
- Whether it was made by a bot

## License

This project is open source and free to use.

---

Built with ❤️ for the Wikimedia community
