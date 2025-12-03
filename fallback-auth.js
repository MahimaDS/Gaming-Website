// Fallback authentication system when backend connectivity fails
document.addEventListener('DOMContentLoaded', function() {
    // Check if we can connect to the backend
    const serverStatusElement = document.getElementById('server-status');
    
    // Test connection and update UI
    testBackendConnection();
    
    // Function to test backend connection
    async function testBackendConnection() {
        if (serverStatusElement) {
            serverStatusElement.textContent = 'Checking server connection...';
            serverStatusElement.style.color = 'gray';
        }
        
        try {
            // Try to connect to the backend
            const response = await fetch('http://localhost:5000/api', {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                mode: 'cors',
                cache: 'no-cache'
            });
            
            if (response.ok || response.status === 401) {
                console.log('✅ Backend server is reachable!');
                if (serverStatusElement) {
                    serverStatusElement.textContent = 'Server: Connected';
                    serverStatusElement.style.color = 'green';
                }
                return true;
            } else {
                console.log(`⚠️ Backend returned status: ${response.status}`);
                if (serverStatusElement) {
                    serverStatusElement.textContent = 'Server: Error';
                    serverStatusElement.style.color = 'orange';
                }
                return false;
            }
        } catch (error) {
            console.error('❌ Cannot connect to backend:', error);
            if (serverStatusElement) {
                serverStatusElement.textContent = 'Server: Disconnected';
                serverStatusElement.style.color = 'red';
                
                // Add retry button
                serverStatusElement.innerHTML = 'Server: Disconnected <button id="retry-connection" style="margin-left: 10px; padding: 2px 5px; font-size: 12px;">Retry</button>';
                
                // Add event listener to retry button
                const retryButton = document.getElementById('retry-connection');
                if (retryButton) {
                    retryButton.addEventListener('click', function() {
                        testBackendConnection();
                    });
                }
            }
            return false;
        }
    }
    
    // Handle Sign In form with fallback
    const signinForm = document.getElementById('signin-form');
    if (signinForm) {
        signinForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = signinForm.querySelector('input[name="email"]').value;
            const password = signinForm.querySelector('input[name="password"]').value;
            
            try {
                // First try online authentication
                const isConnected = await testBackendConnection();
                
                if (isConnected) {
                    // Try to sign in using the backend API
                    try {
                        const response = await fetch('http://localhost:5000/api/users/login', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({ email, password })
                        });
                        
                        if (!response.ok) {
                            const errorData = await response.json();
                            throw new Error(errorData.message || 'Login failed');
                        }
                        
                        const data = await response.json();
                        console.log('Login successful:', data);
                        
                        // Store user data in localStorage for session persistence
                        localStorage.setItem('user', JSON.stringify(data));
                        
                        // Show success message and redirect
                        showMessage(signinForm, 'Login successful! Redirecting...', false);
                        setTimeout(() => {
                            window.location.href = 'index.html';
                        }, 1500);
                    } catch (error) {
                        console.error('API login error:', error);
                        showMessage(signinForm, error.message || 'Login failed. Please check your credentials.', true);
                    }
                } else {
                    // Fallback to demo login for testing
                    console.log('Using fallback authentication due to backend connectivity issues');
                    
                    // Demo credentials for testing
                    if (email === 'demo@example.com' && password === 'password') {
                        const demoUser = {
                            _id: 'demo123',
                            name: 'Demo User',
                            email: 'demo@example.com',
                            token: 'demo-jwt-token'
                        };
                        
                        // Store demo user in localStorage
                        localStorage.setItem('user', JSON.stringify(demoUser));
                        
                        // Show success message and redirect
                        showMessage(signinForm, 'Demo login successful! Redirecting...', false);
                        setTimeout(() => {
                            window.location.href = 'index.html';
                        }, 1500);
                    } else {
                        showMessage(signinForm, 'Login failed. Use demo@example.com / password for testing.', true);
                    }
                }
            } catch (error) {
                console.error('Login error:', error);
                showMessage(signinForm, error.message || 'Login failed. Please check your credentials or try the demo account.', true);
            }
        });
    }
    
    // Handle Sign Up form with fallback
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = signupForm.querySelector('input[name="username"]').value;
            const email = signupForm.querySelector('input[name="email"]').value;
            const password = signupForm.querySelector('input[name="password"]').value;
            const confirmPassword = signupForm.querySelector('input[name="confirmPassword"]').value;
            
            // Validate passwords match
            if (password !== confirmPassword) {
                showMessage(signupForm, 'Passwords do not match', true);
                return;
            }
            
            try {
                // First try online registration
                const isConnected = await testBackendConnection();
                
                if (isConnected) {
                    // Try to register using the backend API
                    try {
                        const response = await fetch('http://localhost:5000/api/users', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({ name, email, password })
                        });
                        
                        if (!response.ok) {
                            const errorData = await response.json();
                            throw new Error(errorData.message || 'Registration failed');
                        }
                        
                        const data = await response.json();
                        console.log('Registration successful:', data);
                        
                        // Store user data in localStorage for session persistence
                        localStorage.setItem('user', JSON.stringify(data));
                        
                        // Show success message and redirect
                        showMessage(signupForm, 'Registration successful! Redirecting...', false);
                        setTimeout(() => {
                            window.location.href = 'index.html';
                        }, 1500);
                    } catch (error) {
                        console.error('API registration error:', error);
                        showMessage(signupForm, error.message || 'Registration failed. Please try again.', true);
                    }
                } else {
                    // Fallback to demo registration for testing
                    console.log('Using fallback registration due to backend connectivity issues');
                    
                    // Create a demo user
                    const demoUser = {
                        _id: 'demo123',
                        name: name,
                        email: email,
                        token: 'demo-jwt-token'
                    };
                    
                    // Store demo user in localStorage
                    localStorage.setItem('user', JSON.stringify(demoUser));
                    
                    // Show success message and redirect
                    showMessage(signupForm, 'Demo registration successful! Redirecting...', false);
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 1500);
                }
            } catch (error) {
                console.error('Registration error:', error);
                showMessage(signupForm, error.message || 'Registration failed. Please try again later.', true);
            }
        });
    }
    
    // Helper function to show messages
    function showMessage(form, message, isError = false) {
        let messageElement = form.querySelector('.message');
        
        if (!messageElement) {
            messageElement = document.createElement('div');
            messageElement.className = 'message';
            form.appendChild(messageElement);
        }
        
        messageElement.textContent = message;
        messageElement.className = isError ? 'message error' : 'message success';
        messageElement.style.display = 'block';
    }
});
