// Wait for the page to fully load before running our code
document.addEventListener('DOMContentLoaded', function() {
    
    // Get references to all the important elements on the page
    const loginSection = document.getElementById('login-section');
    const registerSection = document.getElementById('register-section');
    const dashboardSection = document.getElementById('dashboard-section');
    const messageDiv = document.getElementById('message');
    
    // Get references to the forms
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    // Get references to the links that switch between login and register
    const showRegisterLink = document.getElementById('show-register');
    const showLoginLink = document.getElementById('show-login');
    
    // Get references to dashboard elements
    const welcomeMessage = document.getElementById('welcome-message');
    const studentDashboard = document.getElementById('student-dashboard');
    const teacherDashboard = document.getElementById('teacher-dashboard');
    const parentDashboard = document.getElementById('parent-dashboard');
    const logoutBtn = document.getElementById('logout-btn');
    
    // Function to show a message to the user (success or error)
    function showMessage(text, type) {
        // Put the message text in the message div
        messageDiv.textContent = text;
        // Remove any old message classes
        messageDiv.className = 'message';
        // Add the new message type class (success or error)
        messageDiv.classList.add(type);
        
        // Hide the message after 5 seconds
        setTimeout(() => {
            messageDiv.textContent = '';
            messageDiv.className = 'message';
        }, 5000);
    }
    
    // Function to hide all sections
    function hideAllSections() {
        loginSection.classList.add('hidden');
        registerSection.classList.add('hidden');
        dashboardSection.classList.add('hidden');
    }
    
    // Function to hide all dashboard types
    function hideAllDashboards() {
        studentDashboard.classList.add('hidden');
        teacherDashboard.classList.add('hidden');
        parentDashboard.classList.add('hidden');
    }
    
    // When user clicks "Register here" link
    showRegisterLink.addEventListener('click', function(e) {
        // Prevent the link from doing its default action
        e.preventDefault();
        // Hide login section and show register section
        loginSection.classList.add('hidden');
        registerSection.classList.remove('hidden');
    });
    
    // When user clicks "Login here" link
    showLoginLink.addEventListener('click', function(e) {
        // Prevent the link from doing its default action
        e.preventDefault();
        // Hide register section and show login section
        registerSection.classList.add('hidden');
        loginSection.classList.remove('hidden');
    });
    
    // When user submits the register form
    registerForm.addEventListener('submit', async function(e) {
        // Prevent the form from submitting normally
        e.preventDefault();
        
        // Get all the values from the register form
        const firstName = document.getElementById('register-firstname').value;
        const lastName = document.getElementById('register-lastname').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const userType = document.getElementById('register-usertype').value;
        
        try {
            // Send the registration data to our server
            const response = await fetch('/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    firstName: firstName,
                    lastName: lastName,
                    email: email,
                    password: password,
                    userType: userType
                })
            });
            
            // Get the server's response
            const result = await response.json();
            
            if (result.success) {
                // If registration worked, show success message and switch to login
                showMessage(result.message, 'success');
                registerForm.reset(); // Clear the form
                registerSection.classList.add('hidden');
                loginSection.classList.remove('hidden');
            } else {
                // If registration failed, show error message
                showMessage(result.message, 'error');
            }
        } catch (error) {
            // If something went wrong with the request, show error
            showMessage('Registration failed. Please try again.', 'error');
        }
    });
    
    // When user submits the login form
    loginForm.addEventListener('submit', async function(e) {
        // Prevent the form from submitting normally
        e.preventDefault();
        
        // Get the email and password from the login form
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        try {
            // Send the login data to our server
            const response = await fetch('/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });
            
            // Get the server's response
            const result = await response.json();
            
            if (result.success) {
                // If login worked, show the appropriate dashboard
                showMessage('Login successful!', 'success');
                
                // Update welcome message with user's name
                welcomeMessage.textContent = `Welcome, ${result.userName}!`;
                
                // Hide all sections first
                hideAllSections();
                hideAllDashboards();
                
                // Show dashboard section
                dashboardSection.classList.remove('hidden');
                
                // Show the correct dashboard based on user type
                if (result.userType === 'student') {
                    studentDashboard.classList.remove('hidden');
                } else if (result.userType === 'teacher') {
                    teacherDashboard.classList.remove('hidden');
                } else if (result.userType === 'parent') {
                    parentDashboard.classList.remove('hidden');
                }
                
                // Clear the login form
                loginForm.reset();
            } else {
                // If login failed, show error message
                showMessage(result.message, 'error');
            }
        } catch (error) {
            // If something went wrong with the request, show error
            showMessage('Login failed. Please try again.', 'error');
        }
    });
    
    // When user clicks logout button
    logoutBtn.addEventListener('click', function() {
        // Hide dashboard and show login section
        hideAllSections();
        hideAllDashboards();
        loginSection.classList.remove('hidden');
        
        // Clear any messages
        messageDiv.textContent = '';
        messageDiv.className = 'message';
        
        // Show logout message
        showMessage('You have been logged out.', 'success');
    });
    
    // Placeholder functions for dashboard buttons
    // These will be expanded later with actual functionality
    
    // Student dashboard buttons
    document.getElementById('study-notes-btn').addEventListener('click', function() {
        showMessage('Study Notes feature coming soon!', 'success');
    });
    
    document.getElementById('take-quiz-btn').addEventListener('click', function() {
        showMessage('Quiz feature coming soon!', 'success');
    });
    
    // Teacher dashboard button
    document.getElementById('view-classes-btn').addEventListener('click', function() {
        showMessage('View Classes feature coming soon!', 'success');
    });
    
    // Parent dashboard button
    document.getElementById('view-child-progress-btn').addEventListener('click', function() {
        showMessage('View Child Progress feature coming soon!', 'success');
    });
    
});