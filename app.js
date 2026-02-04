// Dashboard state
const state = {
    totalEvents: 0,
    editsCount: 0,
    botsCount: 0,
    wikis: {},
    users: {},
    recentChanges: [],
    isPaused: false,
    hideBots: true,
    eventsInLastMinute: [],
    maxRecentChanges: 50
};

// DOM elements
const elements = {
    totalEvents: document.getElementById('totalEvents'),
    editsCount: document.getElementById('editsCount'),
    botsCount: document.getElementById('botsCount'),
    eventsPerMinute: document.getElementById('eventsPerMinute'),
    topWikis: document.getElementById('topWikis'),
    topUsers: document.getElementById('topUsers'),
    recentChanges: document.getElementById('recentChanges'),
    status: document.getElementById('status'),
    lastUpdate: document.getElementById('lastUpdate'),
    pauseBtn: document.getElementById('pauseBtn'),
    clearBtn: document.getElementById('clearBtn'),
    hideBotsCheckbox: document.getElementById('hideBotsCheckbox')
};

// EventSource connection
let eventSource;

// Initialize the dashboard
function init() {
    connectToStream();
    setupEventListeners();
    startEventsPerMinuteTimer();
}

// Connect to Wikimedia stream
function connectToStream() {
    try {
        eventSource = new EventSource('https://stream.wikimedia.org/v2/stream/recentchange');
        
        eventSource.onopen = () => {
            updateStatus('🟢 Connected', 'green');
        };

        eventSource.onerror = (error) => {
            updateStatus('🔴 Connection Error', 'red');
            console.error('EventSource error:', error);
        };

        eventSource.onmessage = (event) => {
            if (state.isPaused) return;
            
            try {
                const change = JSON.parse(event.data);
                processChange(change);
            } catch (err) {
                console.error('Error parsing event:', err);
            }
        };
    } catch (error) {
        updateStatus('🔴 Failed to connect', 'red');
        console.error('Connection error:', error);
    }
}

// Process incoming change data
function processChange(change) {
    // Update counters
    state.totalEvents++;
    state.eventsInLastMinute.push(Date.now());
    
    if (change.type === 'edit') {
        state.editsCount++;
    }
    
    if (change.bot) {
        state.botsCount++;
    }
    
    // Track wiki activity
    const wiki = change.server_name || change.wiki || 'unknown';
    state.wikis[wiki] = (state.wikis[wiki] || 0) + 1;
    
    // Track user activity
    if (change.user) {
        if (!state.users[change.user]) {
            state.users[change.user] = { count: 0, isBot: change.bot };
        }
        state.users[change.user].count++;
    }
    
    // Add to recent changes (with bot filtering)
    if (!state.hideBots || !change.bot) {
        state.recentChanges.unshift({
            title: change.title || 'Unknown',
            user: change.user || 'Anonymous',
            wiki: wiki,
            type: change.type,
            timestamp: new Date(change.timestamp * 1000),
            comment: change.comment || '',
            url: change.meta?.uri || '#',
            isBot: change.bot || false
        });
        
        // Limit recent changes list
        if (state.recentChanges.length > state.maxRecentChanges) {
            state.recentChanges.pop();
        }
    }
    
    // Update UI
    updateStats();
    updateTopLists();
    updateRecentChangesList();
    updateLastUpdate();
}

// Update statistics display
function updateStats() {
    elements.totalEvents.textContent = state.totalEvents.toLocaleString();
    elements.editsCount.textContent = state.editsCount.toLocaleString();
    elements.botsCount.textContent = state.botsCount.toLocaleString();
}

// Update top wikis and users
function updateTopLists() {
    // Top wikis
    const topWikis = Object.entries(state.wikis)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
    
    elements.topWikis.innerHTML = topWikis.map(([wiki, count]) => `
        <div class="list-item">
            <span class="item-name">${escapeHtml(wiki)}</span>
            <span class="item-count">${count}</span>
        </div>
    `).join('');
    
    // Top users (excluding bots if filter is on)
    const topUsers = Object.entries(state.users)
        .filter(([user, data]) => !state.hideBots || !data.isBot)
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 10);
    
    elements.topUsers.innerHTML = topUsers.map(([user, data]) => `
        <div class="list-item">
            <span class="item-name">${escapeHtml(user)}${data.isBot ? ' 🤖' : ''}</span>
            <span class="item-count">${data.count}</span>
        </div>
    `).join('');
}

// Update recent changes list
function updateRecentChangesList() {
    elements.recentChanges.innerHTML = state.recentChanges.map(change => {
        const typeIcon = getTypeIcon(change.type);
        const timeSince = getTimeSince(change.timestamp);
        
        return `
            <div class="change-item ${change.isBot ? 'bot-change' : ''}">
                <div class="change-header">
                    <span class="change-type">${typeIcon} ${change.type}</span>
                    <span class="change-time">${timeSince}</span>
                </div>
                <div class="change-title">
                    <a href="${change.url}" target="_blank" rel="noopener">${escapeHtml(change.title)}</a>
                </div>
                <div class="change-meta">
                    <span class="change-user">👤 ${escapeHtml(change.user)}</span>
                    <span class="change-wiki">🌐 ${escapeHtml(change.wiki)}</span>
                </div>
                ${change.comment ? `<div class="change-comment">${escapeHtml(change.comment)}</div>` : ''}
            </div>
        `;
    }).join('');
}

// Calculate events per minute
function startEventsPerMinuteTimer() {
    setInterval(() => {
        const now = Date.now();
        const oneMinuteAgo = now - 60000;
        
        // Remove events older than 1 minute
        state.eventsInLastMinute = state.eventsInLastMinute.filter(time => time > oneMinuteAgo);
        
        elements.eventsPerMinute.textContent = state.eventsInLastMinute.length;
    }, 1000);
}

// Event listeners
function setupEventListeners() {
    elements.pauseBtn.addEventListener('click', () => {
        state.isPaused = !state.isPaused;
        elements.pauseBtn.textContent = state.isPaused ? '▶️ Resume' : '⏸️ Pause';
    });
    
    elements.clearBtn.addEventListener('click', () => {
        state.recentChanges = [];
        updateRecentChangesList();
    });
    
    elements.hideBotsCheckbox.addEventListener('change', (e) => {
        state.hideBots = e.target.checked;
        state.recentChanges = [];
        updateTopLists();
    });
}

// Utility functions
function updateStatus(text, color) {
    elements.status.textContent = text;
    elements.status.style.color = color;
}

function updateLastUpdate() {
    elements.lastUpdate.textContent = `Last update: ${new Date().toLocaleTimeString()}`;
}

function getTypeIcon(type) {
    const icons = {
        'edit': '✏️',
        'new': '✨',
        'log': '📋',
        'categorize': '🏷️'
    };
    return icons[type] || '📄';
}

function getTimeSince(timestamp) {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    return `${Math.floor(seconds / 3600)}h ago`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Start the dashboard
init();
