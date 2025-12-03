document.addEventListener('DOMContentLoaded', function() {
    import { isAuthenticated, getUserData, logout, updateAuthUI } from './authService.js';
}
    // Authentication UI handling
    const loginBtn = document.getElementById('loginBtn');
    const profileBtn = document.getElementById('profileBtn');
    const logoutBtn = document.getElementById('logoutButton'); // Changed to logoutButton
    const walletBtn = document.getElementById('walletBtn');
    
    // Check if user is logged in from localStorage
    const checkAuthStatus = () => {
        updateAuthUI(loginBtn, logoutBtn, walletBtn, profileBtn, null, null);
    };
    
    // Run on page load
    checkAuthStatus();
    
    // Login button click handler (for main login button)
    if (loginBtn) {
        loginBtn.addEventListener('click', function() {
            window.location.href = 'signin.html';
        });
    }
    
    // Wallet button click handler
    if (walletBtn) {
        walletBtn.addEventListener('click', function() {
            window.location.href = 'dashboard.html';
        });
    }
    
    // Profile button click handler
    if (profileBtn) {
        profileBtn.addEventListener('click', function() {
            alert('Profile page coming soon!');
        });
    }
    
    // Logout button click handler (for main logout button)
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async function() {
            await logout();
            alert('You have been logged out!');
            window.location.href = 'index.html';
        });
    }
    
    // Bottom navigation functionality
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all items
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Add active class to clicked item
            this.classList.add('active');
            
            // Handle navigation based on tab name
            const tabName = this.querySelector('span').textContent.toLowerCase();
            
            // Navigate to appropriate page or show alert
            switch(tabName) {
                case 'home':
                    // Already on home page
                    break;
                case 'wallet':
                    window.location.href = 'dashboard.html';
                    break;
                case 'profile':
                    // Check if user is logged in
                    const user = localStorage.getItem('user');
                    if (user) {
                        // Navigate to profile page when implemented
                        alert('Profile page will be implemented soon!');
                    } else {
                        window.location.href = 'signin.html';
                    }
                    break;
                default:
                    alert(`${tabName} section will be implemented soon!`);
            }
        });
    });
    
    // Action buttons click handlers
    const actionButtons = document.querySelectorAll('.action-btn');
    
    actionButtons.forEach(button => {
        button.addEventListener('click', function() {
            const cardTitle = this.closest('.card-content').querySelector('h3').textContent;
            
            // Handle different card actions
            switch(cardTitle) {
                case 'Invite Friends':
                    showShareOptions();
                    break;
                case 'Task Offers':
                    alert('Loading available tasks...');
                    break;
                case 'Survey Offers':
                    alert('Connecting to survey partners...');
                    break;
                case 'Lucky Number':
                    showLuckyNumberGame();
                    break;
                case 'Jackpot':
                    showJackpotGame();
                    break;
                case 'Play Games':
                    alert('Opening games catalog...');
                    break;
                case 'Play Quiz':
                    alert('Loading quiz categories...');
                    break;
                default:
                    alert(`${cardTitle} feature coming soon!`);
            }
        });
    });
    
    // Game card hover effects and click handlers
    const gameCards = document.querySelectorAll('.game-card');
    
    gameCards.forEach(card => {
        const playBtn = card.querySelector('.play-btn');
        const gameTitle = card.querySelector('.game-title').textContent;
        
        playBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            alert(`Starting ${gameTitle}! Game will open soon.`);
        });
        
        card.addEventListener('click', function() {
            const playBtn = this.querySelector('.play-btn');
            playBtn.click();
        });
    });
    
    // Daily reward claim button
    const claimBtn = document.querySelector('.claim-btn');
    
    claimBtn.addEventListener('click', function() {
        const activeDay = document.querySelector('.day.active');
        
        if (activeDay) {
            alert('Congratulations! You claimed your daily reward.');
            activeDay.classList.remove('active');
            activeDay.classList.add('checked');
            
            // Find next day to make active
            const nextDay = activeDay.nextElementSibling;
            if (nextDay) {
                nextDay.classList.add('active');
            } else {
                claimBtn.textContent = 'All Rewards Claimed!';
                claimBtn.disabled = true;
            }
        } else {
            alert('You have already claimed all available rewards!');
        }
    });
    
    // Animation for cards on page load
    const allCards = document.querySelectorAll('.card');
    
    allCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 100 * index);
    });
    
    // Helper functions
    function showShareOptions() {
        alert('Share with your friends to earn rewards!\n\nAvailable options:\n- WhatsApp\n- Facebook\n- Copy Referral Link');
    }
    
    function showLuckyNumberGame() {
        const userNumber = prompt('Enter a number between 1 and 10:');
        const luckyNumber = Math.floor(Math.random() * 10) + 1;
        
        if (userNumber && !isNaN(userNumber)) {
            if (parseInt(userNumber) === luckyNumber) {
                alert(`Congratulations! Your number ${userNumber} matches the lucky number ${luckyNumber}. You won 100 coins!`);
            } else {
                alert(`Sorry! Your number was ${userNumber}, but the lucky number was ${luckyNumber}. Try again tomorrow!`);
            }
        }
    }
    
    function showJackpotGame() {
        alert('🎰 JACKPOT GAME 🎰\n\nWin up to ₹10,000 in our jackpot draw!\nSpin the wheel for a chance to win big prizes.');
        
        setTimeout(() => {
            const prizes = [
                "₹50 coins", 
                "₹100 coins", 
                "₹500 coins", 
                "₹1000 coins", 
                "₹5000 coins", 
                "₹10000 MEGA JACKPOT!",
                "Better luck next time",
                "Try again"
            ];
            
            const randomIndex = Math.floor(Math.random() * prizes.length);
            const result = prizes[randomIndex];
            
            if (result.includes("MEGA JACKPOT")) {
                alert(`🎉🎉🎉 CONGRATULATIONS! 🎉🎉🎉\n\nYou've won the ${result}\n\nYour account will be credited soon!`);
            } else if (result.includes("coins")) {
                alert(`🎉 Winner! 🎉\n\nYou've won ${result}!\n\nKeep playing for a chance to win the MEGA JACKPOT!`);
            } else {
                alert(`${result}. Don't give up, the MEGA JACKPOT could be yours next time!`);
            }
        }, 1500);
    }
});
    // Header right-corner elements
    const headerUser = document.getElementById('headerUser');
    const startGameBtn = document.getElementById('startGameBtn');

    // Populate header with user info and enable Play button if logged in
    const user = getUserData();
    if (user && user.name) {
        headerUser.textContent = `Hi, ${user.name}`;
        startGameBtn.style.display = 'inline-block';
        // Optionally fetch points and show them
        fetch('http://127.0.0.1:5001/api/users/me', {
            headers: { Authorization: `Bearer ${user.token}` }
        }).then(r => r.json()).then(profile => {
            if (profile && typeof profile.points !== 'undefined') {
                headerUser.textContent = `Hi, ${user.name} • ${profile.points} pts`;
            }
        }).catch(() => { /* ignore */ });
    } else {
        headerUser.textContent = 'Not logged in';
        startGameBtn.style.display = 'none';
    }

    // Start game session and redirect to partner
    startGameBtn.addEventListener('click', async () => {
        const u = getUserData();
        if (!u || !u.token) {
            alert('Please sign in to play.');
            window.location.href = 'signin.html';
            return;
        }
        try {
            const resp = await fetch('http://127.0.0.1:5001/api/games/click', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${u.token}`
                },
                body: JSON.stringify({
                    gameId: 'archery_world_tour',
                    partnerId: 'partnerA',
                    redirectUrl: 'https://partner.example/play'
                })
            });
            const data = await resp.json();
            if (!resp.ok) {
                alert(data.message || 'Unable to start game.');
                return;
            }
            // Redirect user to the partner with signed parameters
            window.location.href = data.redirectUrl;
        } catch (e) {
            alert('Network error while starting game.');
        }
    });
    // Keep your existing bottom nav and action button handlers
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all items
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Add active class to clicked item
            this.classList.add('active');
            
            // Handle navigation based on tab name
            const tabName = this.querySelector('span').textContent.toLowerCase();
            
            // Navigate to appropriate page or show alert
            switch(tabName) {
                case 'home':
                    // Already on home page
                    break;
                case 'wallet':
                    window.location.href = 'dashboard.html';
                    break;
                case 'profile':
                    // Check if user is logged in
                    const user = localStorage.getItem('user');
                    if (user) {
                        // Navigate to profile page when implemented
                        alert('Profile page will be implemented soon!');
                    } else {
                        window.location.href = 'signin.html';
                    }
                    break;
                default:
                    alert(`${tabName} section will be implemented soon!`);
            }
        });
    });
    
    // Action buttons click handlers
    const actionButtons = document.querySelectorAll('.action-btn');
    
    actionButtons.forEach(button => {
        button.addEventListener('click', function() {
            const cardTitle = this.closest('.card-content').querySelector('h3').textContent;
            
            // Handle different card actions
            switch(cardTitle) {
                case 'Invite Friends':
                    showShareOptions();
                    break;
                case 'Task Offers':
                    alert('Loading available tasks...');
                    break;
                case 'Survey Offers':
                    alert('Connecting to survey partners...');
                    break;
                case 'Lucky Number':
                    showLuckyNumberGame();
                    break;
                case 'Jackpot':
                    showJackpotGame();
                    break;
                case 'Play Games':
                    alert('Opening games catalog...');
                    break;
                case 'Play Quiz':
                    alert('Loading quiz categories...');
                    break;
                default:
                    alert(`${cardTitle} feature coming soon!`);
            }
        });
    });
    
    // Game card hover effects and click handlers
    const gameCards = document.querySelectorAll('.game-card');
    
    gameCards.forEach(card => {
        const playBtn = card.querySelector('.play-btn');
        const gameTitle = card.querySelector('.game-title').textContent;
        
        playBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            alert(`Starting ${gameTitle}! Game will open soon.`);
        });
        
        card.addEventListener('click', function() {
            const playBtn = this.querySelector('.play-btn');
            playBtn.click();
        });
    });
    
    // Daily reward claim button
    const claimBtn = document.querySelector('.claim-btn');
    
    claimBtn.addEventListener('click', function() {
        const activeDay = document.querySelector('.day.active');
        
        if (activeDay) {
            alert('Congratulations! You claimed your daily reward.');
            activeDay.classList.remove('active');
            activeDay.classList.add('checked');
            
            // Find next day to make active
            const nextDay = activeDay.nextElementSibling;
            if (nextDay) {
                nextDay.classList.add('active');
            } else {
                claimBtn.textContent = 'All Rewards Claimed!';
                claimBtn.disabled = true;
            }
        } else {
            alert('You have already claimed all available rewards!');
        }
    });
    
    // Animation for cards on page load
    const allCards = document.querySelectorAll('.card');
    
    allCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 100 * index);
    });
    
    // Helper functions
    function showShareOptions() {
        alert('Share with your friends to earn rewards!\n\nAvailable options:\n- WhatsApp\n- Facebook\n- Copy Referral Link');
    }
    
    function showLuckyNumberGame() {
        const userNumber = prompt('Enter a number between 1 and 10:');
        const luckyNumber = Math.floor(Math.random() * 10) + 1;
        
        if (userNumber && !isNaN(userNumber)) {
            if (parseInt(userNumber) === luckyNumber) {
                alert(`Congratulations! Your number ${userNumber} matches the lucky number ${luckyNumber}. You won 100 coins!`);
            } else {
                alert(`Sorry! Your number was ${userNumber}, but the lucky number was ${luckyNumber}. Try again tomorrow!`);
            }
        }
    }
    
    function showJackpotGame() {
        alert('🎰 JACKPOT GAME 🎰\n\nWin up to ₹10,000 in our jackpot draw!\nSpin the wheel for a chance to win big prizes.');
        
        setTimeout(() => {
            const prizes = [
                "₹50 coins", 
                "₹100 coins", 
                "₹500 coins", 
                "₹1000 coins", 
                "₹5000 coins", 
                "₹10000 MEGA JACKPOT!",
                "Better luck next time",
                "Try again"
            ];
            
            const randomIndex = Math.floor(Math.random() * prizes.length);
            const result = prizes[randomIndex];
            
            if (result.includes("MEGA JACKPOT")) {
                alert(`🎉🎉🎉 CONGRATULATIONS! 🎉🎉🎉\n\nYou've won the ${result}\n\nYour account will be credited soon!`);
            } else if (result.includes("coins")) {
                alert(`🎉 Winner! 🎉\n\nYou've won ${result}!\n\nKeep playing for a chance to win the MEGA JACKPOT!`);
            } else {
                alert(`${result}. Don't give up, the MEGA JACKPOT could be yours next time!`);
            }
        }, 1500);
    }
});