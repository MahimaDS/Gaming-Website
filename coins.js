import { isAuthenticated, getUserData, setUserData } from './authService.js';

const API_BASE = 'http://127.0.0.1:5001';

export async function refreshCoinsFromServer() {
    const user = getUserData();
    if (!user || !user.token) return;

    try {
        const resp = await fetch(`${API_BASE}/api/users/me`, {
            headers: { Authorization: `Bearer ${user.token}` }
        });
        if (!resp.ok) return;

        const profile = await resp.json();
        if (profile && typeof profile.points !== 'undefined') {
            const updated = { ...user, points: profile.points, name: profile.name || user.name };
            setUserData(updated);
            renderCoins(profile.points);

            // Broadcast immediate sync to other tabs/pages
            try {
                const bc = new BroadcastChannel('coins-sync');
                bc.postMessage({
                    type: 'coins:update',
                    points: profile.points,
                    name: profile.name || user.name,
                    when: Date.now()
                });
                bc.close();
                localStorage.setItem('coins:refresh', String(Date.now()));
            } catch { /* ignore */ }

            if (typeof window.coinHUDRefresh === 'function') {
                window.coinHUDRefresh();
            }
        }
    } catch {
        // ignore errors
    }
}

export function renderCoins(points = null) {
    const user = getUserData();
    const value = points ?? (user && user.points) ?? 0;

    // Update all coins badges by role or id
    const els = document.querySelectorAll('[data-role="coins-badge"], #coinsBadge');
    els.forEach(el => {
        el.textContent = `${value} coins`;
    });
}

export async function handleGameReturnFromQuery() {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('sessionId');
    const event = params.get('event');
    const durationSec = params.get('durationSec');

    if (!sessionId || !event) return;

    try {
        const url = new URL(`${API_BASE}/api/games/return`);
        url.searchParams.set('sessionId', sessionId);
        url.searchParams.set('event', event);
        if (durationSec) url.searchParams.set('durationSec', durationSec);

        const resp = await fetch(url.toString(), { method: 'GET' });
        // Regardless of response, refresh coins from server
        await refreshCoinsFromServer();
    } catch {
        // ignore errors
    } finally {
        // Optional: clean URL params after processing
        const cleanUrl = window.location.origin + window.location.pathname;
        window.history.replaceState({}, '', cleanUrl);
    }
}

export function initCoinsUI() {
    renderCoins();

    // Refresh on page load
    refreshCoinsFromServer();

    // Refresh when tab gains focus (user might have just completed a session)
    window.addEventListener('focus', () => {
        refreshCoinsFromServer();
    });

    // Sync across tabs/pages if localStorage changes
    window.addEventListener('storage', (e) => {
        if (e.key === 'user') {
            renderCoins();
        }
    });
}