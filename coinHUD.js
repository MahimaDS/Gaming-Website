(function () {
  const API_BASE = 'http://127.0.0.1:5001';
  const STORAGE_KEY = 'user';
  const CHANNEL_NAME = 'coin-updates';

  let bc = null;
  try {
    bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;
  } catch (_) {}

  function getUser() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function ensureStyles() {
    let style = document.getElementById('coinBadgeStyles');
    if (style) return;
    style = document.createElement('style');
    style.id = 'coinBadgeStyles';
    style.textContent = `
      .coin-hud {
        position: fixed;
        right: 12px;
        top: 12px;
        display: none;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        background: #ffffff;
        color: #333;
        padding: 8px 12px;
        border-radius: 16px;
        font-size: 12px;
        box-shadow: 0 2px 12px rgba(0,0,0,0.15);
        z-index: 9999;
        min-width: 100px;
        text-align: center;
      }
      .coin-points {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        font-weight: 600;
        font-size: 14px;
      }
      .coin-points::before { content: "🪙"; }
      .coin-username {
        font-size: 12px;
        color: #333;
        font-weight: 500;
        margin-top: 2px;
        border-top: 1px solid #eee;
        padding-top: 4px;
        width: 100%;
      }
      .coin-toast {
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #4CAF50;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-size: 16px;
        font-weight: bold;
        box-shadow: 0 4px 8px rgba(0,0,0,0.2);
        display: flex;
        align-items: center;
        gap: 8px;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.3s ease;
      }
      .coin-toast.show {
        opacity: 1;
      }
      .coin-toast::before {
        content: "🪙";
        font-size: 20px;
      }
    `;
    document.head.appendChild(style);
  }

  function ensureHUD() {
    let hud = document.getElementById('coinHUD');
    if (!hud) {
      ensureStyles();
      hud = document.createElement('div');
      hud.id = 'coinHUD';
      hud.className = 'coin-hud';
      
      const pointsEl = document.createElement('div');
      pointsEl.className = 'coin-points';
      pointsEl.textContent = '...';
      
      const usernameEl = document.createElement('div');
      usernameEl.className = 'coin-username';
      usernameEl.textContent = '';
      
      hud.appendChild(pointsEl);
      hud.appendChild(usernameEl);
      document.body.appendChild(hud);
    }
    return hud;
  }

  function renderPoints(points) {
    const hud = ensureHUD();
    const user = getUser();

    if (!user || !user.token) {
      hud.style.display = 'none';
      return;
    }

    const pointsEl = hud.querySelector('.coin-points');
    const usernameEl = hud.querySelector('.coin-username');

    hud.style.display = 'flex';
    pointsEl.textContent = `${points} pts`;
    usernameEl.textContent = user.name || 'User';

    // If a header user element exists, show combined text there.
    const headerUser = document.getElementById('headerUser');
    if (headerUser && user.name) {
      headerUser.textContent = `Hi, ${user.name} • ${points} pts`;
    }
  }

  async function fetchPoints() {
    const user = getUser();
    if (!user || !user.token) {
      renderPoints(0);
      return;
    }
    try {
      const resp = await fetch(`${API_BASE}/api/users/me`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      const profile = await resp.json();
      if (!resp.ok || !profile || typeof profile.points === 'undefined') {
        renderPoints(0);
        return;
      }
      // Cache latest points in localStorage user object for quick reads.
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...user, points: profile.points }));
      } catch (_) {}
      renderPoints(profile.points);
    } catch (_) {
      renderPoints(typeof user?.points === 'number' ? user.points : 0);
    }
  }

  // Minimal handler for partner return parameters (works on any page)
  async function handleReturnFromQuery() {
    try {
      const params = new URLSearchParams(window.location.search);
      const sessionId = params.get('sessionId');
      const event = params.get('event');
      const durationSec = params.get('durationSec');

      if (!sessionId || !event) return;

      const url = new URL(`${API_BASE}/api/games/return`);
      url.searchParams.set('sessionId', sessionId);
      url.searchParams.set('event', event);
      if (durationSec) url.searchParams.set('durationSec', durationSec);

      // Call the API and check if points were awarded
      try {
        const response = await fetch(url.toString(), { method: 'GET' });
        const data = await response.json();
        
        // Show toast if points were awarded
        if (data.pointsAwarded > 0) {
          showCoinToast(`+${data.pointsAwarded} coins earned!`);
        }
      } catch (err) {
        // Fire-and-forget fallback
        fetch(url.toString(), { method: 'GET' }).catch(() => {});
      }
      
      setTimeout(fetchPoints, 250);

      // Clean URL so it doesn't keep re-triggering
      const cleanUrl = window.location.origin + window.location.pathname;
      window.history.replaceState({}, '', cleanUrl);
    } catch (_) {}
  }
  
  // Show a toast notification when coins are awarded
  function showCoinToast(message) {
    // Remove any existing toast
    const existingToast = document.querySelector('.coin-toast');
    if (existingToast) {
      existingToast.remove();
    }
    
    // Create new toast
    const toast = document.createElement('div');
    toast.className = 'coin-toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    // Show the toast
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Hide and remove after 3 seconds
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // Refresh when page becomes visible
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') fetchPoints();
  });

  // Periodic refresh
  setInterval(fetchPoints, 60_000);

  // Listen for cross-page updates via BroadcastChannel
  if (bc) {
    bc.addEventListener('message', (ev) => {
      try {
        const msg = ev.data || {};
        if (msg.type === 'coins:update' && typeof msg.points === 'number') {
          renderPoints(msg.points);
        } else {
          fetchPoints();
        }
      } catch (_) {
        fetchPoints();
      }
    });
  }

  // Fallback sync via localStorage events
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY || e.key === 'coins:refresh') {
      fetchPoints();
    }
  });

  // Expose a manual refresh hook if needed
  window.coinHUDRefresh = fetchPoints;

  // Initial run
  handleReturnFromQuery();
  fetchPoints();
})();