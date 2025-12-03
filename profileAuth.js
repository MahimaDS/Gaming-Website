// profileAuth.js

import { isAuthenticated, logout, updateAuthUI } from './authService.js';

document.addEventListener('DOMContentLoaded', () => {
    const loginButton = document.getElementById('loginButton');
    const logoutButton = document.getElementById('logoutButton');

    // Function to check authentication status and update UI
    function checkProfileAuthStatus() {
        updateAuthUI(null, null, null, null, loginButton, logoutButton);
    }

    // Event Listeners for Login and Logout Buttons
    if (loginButton) {
        loginButton.addEventListener('click', () => {
            window.location.href = 'signin.html';
        });
    }

    if (logoutButton) {
        logoutButton.addEventListener('click', async () => {
            await logout();
            window.location.href = 'welcome.html';
        });
    }

    // Initial check on page load
    checkProfileAuthStatus();
});