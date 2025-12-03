// authService.js

const AUTH_STORAGE_KEY = 'user'; // Key for storing user data in localStorage

// Function to get current authentication status
export function isAuthenticated() {
    return localStorage.getItem(AUTH_STORAGE_KEY) !== null;
}

// Function to get user data
export function getUserData() {
    const userData = localStorage.getItem(AUTH_STORAGE_KEY);
    return userData ? JSON.parse(userData) : null;
}

// Function to set user data (e.g., after successful login)
export function setUserData(userData) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
}

// Function to handle user login (client-side only, assumes backend handles actual auth)
export async function login(email, password) {
    try {
        const response = await fetch('http://localhost:5001/api/users/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok && data.token) {
            // Store user data including the token
            setUserData({
                _id: data._id,
                name: data.name,
                email: data.email,
                token: data.token,
                lastLoginAt: data.lastLoginAt
            });
            console.log('User logged in successfully:', data);
            return { success: true, data };
        } else {
            console.error('Login failed:', data.message || 'Invalid credentials');
            return { success: false, message: data.message || 'Invalid credentials' };
        }
    } catch (error) {
        console.error('Login API call error:', error);
        return { success: false, message: 'Network error or server unreachable.' };
    }
}

// Function to handle user signup (client-side only, assumes backend handles actual auth)
export async function signup(name, email, password) {
    try {
        console.log('Sending signup request with:', { name, email, password: '***' });
        const response = await fetch('http://localhost:5001/api/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();
        console.log('Signup response:', data);

        if (response.ok) {
            // Store user data after successful signup for automatic login
            setUserData(data);
            console.log('User signed up successfully:', data);
            return { success: true, data };
        } else {
            console.error('Signup failed:', data.message);
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('Signup API call error:', error);
        return { success: false, message: 'Network error or server unreachable.' };
    }
}

// Function to handle user logout
export async function logout() {
    try {
        const user = getUserData();
        if (user && user.token) {
            // Call the logout API (if applicable)
            const response = await fetch('http://localhost:5001/api/users/logout', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${user.token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (response.ok) {
                console.log('Logged out successfully on server');
            } else {
                console.warn('Server logout failed or returned non-OK status:', response.status);
            }
        }
    } catch (error) {
        console.error('Logout API call error:', error);
    } finally {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        console.log('User logged out from client-side.');
    }
}

// Function to update UI based on authentication status
export function updateAuthUI(loginBtn, logoutBtn, walletBtn, profileBtn, profileLoginBtn, profileLogoutBtn) {
    const authenticated = isAuthenticated();

    // Main page buttons
    if (loginBtn) loginBtn.style.display = authenticated ? 'none' : 'inline-block';
    if (walletBtn) walletBtn.style.display = authenticated ? 'inline-block' : 'none';
    if (profileBtn) profileBtn.style.display = authenticated ? 'inline-block' : 'none';
    // The main logout button might be handled by script.js, so we don't explicitly set its display here
    // if (logoutBtn) logoutBtn.style.display = authenticated ? 'inline-block' : 'none';

    // Profile page specific buttons
    if (profileLoginBtn) profileLoginBtn.style.display = authenticated ? 'none' : 'block';
    if (profileLogoutBtn) profileLogoutBtn.style.display = authenticated ? 'block' : 'none';
}