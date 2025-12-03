document.addEventListener('DOMContentLoaded', function() {
    // Force offline mode since online mode consistently fails
    const isOfflineMode = true;
    console.log('Running in offline mode - using localStorage for authentication');
    
    // Local storage database functions
    const USERS_STORAGE_KEY = 'app_users';
    
    function getUsers() {
        const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
        return usersJson ? JSON.parse(usersJson) : [];
    }
    
    function saveUsers(users) {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    }
    
    // Simple hash function for passwords
    function hashPassword(password) {
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString(16);
    }
    
    // Generate a token
    function generateToken() {
        return Math.random().toString(36).substring(2) + Date.now().toString(36);
    }
    // Toggle password visibility
    const toggleButtons = document.querySelectorAll('.toggle-password');
    
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const passwordInput = document.getElementById(targetId);
            
            // Toggle password visibility
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                this.classList.remove('fa-eye');
                this.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                this.classList.remove('fa-eye-slash');
                this.classList.add('fa-eye');
            }
        });
    });
    
    // Handle Sign In form
    const signinForm = document.getElementById('signin-form');
    
    if (signinForm) {
        signinForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = signinForm.querySelector('input[name="email"]').value;
            const password = signinForm.querySelector('input[name="password"]').value;
            
            // Create error message element if it doesn't exist
            let errorMessage = document.querySelector('.error-message');
            if (!errorMessage) {
                errorMessage = document.createElement('div');
                errorMessage.className = 'error-message';
                errorMessage.style.color = 'red';
                errorMessage.style.marginBottom = '15px';
                errorMessage.style.display = 'none';
                signinForm.insertBefore(errorMessage, signinForm.querySelector('button[type="submit"]'));
            }
            
            // Clear previous error messages
            errorMessage.style.display = 'none';
            errorMessage.textContent = '';
            
            try {
                console.log('Attempting to sign in using offline mode...');
                
                // Get users from localStorage
                const users = getUsers();
                
                // Find user by email
                const user = users.find(u => u.email === email);
                
                // Check if user exists and password matches
                if (!user) {
                    throw new Error('User not found');
                }
                
                if (user.password !== hashPassword(password)) {
                    throw new Error('Invalid password');
                }
                
                // Create user data with token
                const data = {
                    _id: user._id,
                    username: user.username,
                    email: user.email,
                    token: generateToken()
                };
                
                console.log('Login successful:', data);
                
                // Login successful
                console.log('Login successful:', data);
                localStorage.setItem('user', JSON.stringify(data));
                window.location.href = 'index.html';
                
            } catch (error) {
                console.error('Login error:', error);
                errorMessage.textContent = error.message || 'Login failed. Please check your credentials.';
                errorMessage.style.display = 'block';
            }
        });
    }
    
    // Handle Sign Up form
    const signupForm = document.getElementById('signup-form');
    
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = signupForm.querySelector('input[name="username"]').value;
            const email = signupForm.querySelector('input[name="email"]').value;
            const password = signupForm.querySelector('input[name="password"]').value;
            const confirmPassword = signupForm.querySelector('input[name="confirmPassword"]').value;
            
            // Create error message element if it doesn't exist
            let errorMessage = document.querySelector('.error-message');
            if (!errorMessage) {
                errorMessage = document.createElement('div');
                errorMessage.className = 'error-message';
                errorMessage.style.color = 'red';
                errorMessage.style.marginBottom = '15px';
                errorMessage.style.display = 'none';
                signupForm.insertBefore(errorMessage, signupForm.querySelector('button[type="submit"]'));
            }
            
            // Clear previous error messages
            errorMessage.style.display = 'none';
            errorMessage.textContent = '';
            
            // Validate passwords match
            if (password !== confirmPassword) {
                errorMessage.textContent = 'Passwords do not match';
                errorMessage.style.display = 'block';
                return;
            }
            
            // Prepare data for API
            const userData = {
                username: name,
                email,
                password
            };
            
            try {
                console.log('Attempting to register user in offline mode...');
                console.log('User data:', userData);
                
                // Get existing users
                const users = getUsers();
                
                // Check if email already exists
                if (users.some(user => user.email === userData.email)) {
                    throw new Error('User with this email already exists');
                }
                
                // Create new user with hashed password
                const newUser = {
                    _id: Date.now().toString(),
                    username: userData.username,
                    email: userData.email,
                    password: hashPassword(userData.password),
                    createdAt: new Date().toISOString()
                };
                
                // Add to users array and save
                users.push(newUser);
                saveUsers(users);
                
                console.log('User registered successfully:', newUser);
                
                // Create response data with token
                const data = {
                    _id: newUser._id,
                    username: newUser.username,
                    email: newUser.email,
                    token: generateToken()
                };
                
                console.log('Registration successful:', data);
                
                // Registration successful
                console.log('Registration successful:', data);
                localStorage.setItem('user', JSON.stringify(data));
                window.location.href = 'index.html';
                
            } catch (error) {
                console.error('Registration error:', error);
                errorMessage.textContent = error.message || 'Registration failed. Please try again.';
                errorMessage.style.display = 'block';
            }
        });
    }
});
