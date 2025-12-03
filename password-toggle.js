// Simple standalone password toggle functionality
document.addEventListener('DOMContentLoaded', function() {
    // Find all password toggle buttons
    const toggleButtons = document.querySelectorAll('.toggle-password');
    
    // Add click event listener to each button
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Get the password input using the data-target attribute
            const targetId = this.getAttribute('data-target');
            const passwordInput = document.getElementById(targetId);
            
            if (passwordInput) {
                // Toggle between password and text type
                if (passwordInput.type === 'password') {
                    passwordInput.type = 'text';
                    this.classList.remove('fa-eye');
                    this.classList.add('fa-eye-slash');
                } else {
                    passwordInput.type = 'password';
                    this.classList.remove('fa-eye-slash');
                    this.classList.add('fa-eye');
                }
            } else {
                console.error('Password input not found: ' + targetId);
            }
        });
    });
});
