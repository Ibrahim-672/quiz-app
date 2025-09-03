// Import the modules we need for our web server
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const session = require('express-session');
const path = require('path');

// Create our web server application
const app = express();
const port = 3000;

// Set up our database connection
const db = new sqlite3.Database('learning_app.db');

// Tell Express to serve static files from the 'public' folder
app.use(express.static('public'));

// Tell Express to understand form data and JSON data
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Set up sessions to remember who is logged in
app.use(session({
  secret: 'simple-learning-secret',
  resave: false,
  saveUninitialized: false
}));

// Create our database tables when the server starts
db.serialize(() => {
  // Create users table to store all user accounts
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    user_type TEXT NOT NULL
  )`);

  // Create quiz_scores table to store student quiz results
  db.run(`CREATE TABLE IF NOT EXISTS quiz_scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    topic TEXT NOT NULL,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    date_taken DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users (id)
  )`);

  // Create parent_child table to link parents with their children
  db.run(`CREATE TABLE IF NOT EXISTS parent_child (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    parent_id INTEGER,
    child_id INTEGER,
    FOREIGN KEY (parent_id) REFERENCES users (id),
    FOREIGN KEY (child_id) REFERENCES users (id)
  )`);
});

// Route to serve the main page (register/login page)
app.get('/', (req, res) => {
  // Send the main HTML file to the user's browser
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Route to handle user registration
app.post('/register', async (req, res) => {
  // Get the form data that the user submitted
  const { firstName, lastName, email, password, userType } = req.body;
  
  try {
    // Encrypt the password so it's safe to store
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Save the new user to the database
    db.run(
      'INSERT INTO users (first_name, last_name, email, password, user_type) VALUES (?, ?, ?, ?, ?)',
      [firstName, lastName, email, hashedPassword, userType],
      function(err) {
        if (err) {
          // If there's an error (like email already exists), tell the user
          res.json({ success: false, message: 'Email already exists or other error' });
        } else {
          // If successful, tell the user they can now log in
          res.json({ success: true, message: 'Registration successful! Please log in.' });
        }
      }
    );
  } catch (error) {
    // If something goes wrong, send an error message
    res.json({ success: false, message: 'Registration failed' });
  }
});

// Route to handle user login
app.post('/login', (req, res) => {
  // Get the email and password from the login form
  const { email, password } = req.body;
  
  // Look for a user with this email in the database
  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err || !user) {
      // If no user found or database error, login fails
      res.json({ success: false, message: 'Invalid email or password' });
      return;
    }
    
    try {
      // Check if the password matches the encrypted password in database
      const passwordMatch = await bcrypt.compare(password, user.password);
      
      if (passwordMatch) {
        // If password is correct, remember this user is logged in
        req.session.userId = user.id;
        req.session.userType = user.user_type;
        req.session.userName = user.first_name;
        
        // Send success response with user type so frontend knows where to go
        res.json({ 
          success: true, 
          userType: user.user_type,
          userName: user.first_name 
        });
      } else {
        // If password is wrong, login fails
        res.json({ success: false, message: 'Invalid email or password' });
      }
    } catch (error) {
      // If something goes wrong checking password, login fails
      res.json({ success: false, message: 'Login failed' });
    }
  });
});

// Start the web server and listen for visitors
app.listen(port, () => {
  console.log(`Learning app server running at http://localhost:${port}`);
});