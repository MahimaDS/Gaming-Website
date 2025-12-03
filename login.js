document.addEventListener('DOMContentLoaded', () => {
    // Handle signup button
    const signupBtn = document.getElementById('signup-btn');
    signupBtn.addEventListener('click', () => {
        window.location.href = 'signup.html';
    });

    // Handle signin button
    const signinBtn = document.getElementById('signin-btn');
    signinBtn.addEventListener('click', () => {
        window.location.href = 'signin.html';
    });

    // Handle skip button
    const skipBtn = document.getElementById('skip-btn');
    skipBtn.addEventListener('click', () => {
        // Store skipped state in localStorage so we know to show login button in navbar
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    });
}); 
