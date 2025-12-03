const express = require('express');
const path = require('path');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 3030;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors());

// Serve static files from the root directory
app.use(express.static(path.join(__dirname)));

// Proxy API requests to the backend
app.post('/api/users', async (req, res) => {
  console.log('Received registration request:', req.body);
  
  try {
    // Forward the request to the backend
    const response = await axios.post('http://localhost:5000/api/users', req.body, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Backend registration response:', response.status, response.data);
    
    // Return the backend response to the client
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Registration error:', error.message);
    
    // If we have a response from the backend, forward it
    if (error.response) {
      console.error('Backend error response:', error.response.status, error.response.data);
      res.status(error.response.status).json(error.response.data);
    } else {
      // Otherwise, return a generic error
      res.status(500).json({ 
        message: 'Error connecting to backend: ' + error.message,
        details: error.toString()
      });
    }
  }
});

// Proxy login requests to the backend
app.post('/api/users/login', async (req, res) => {
  console.log('Received login request:', req.body);
  
  try {
    // Forward the request to the backend
    const response = await axios.post('http://localhost:5000/api/users/login', req.body, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Backend login response:', response.status, response.data);
    
    // Return the backend response to the client
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Login error:', error.message);
    
    // If we have a response from the backend, forward it
    if (error.response) {
      console.error('Backend error response:', error.response.status, error.response.data);
      res.status(error.response.status).json(error.response.data);
    } else {
      // Otherwise, return a generic error
      res.status(500).json({ 
        message: 'Error connecting to backend: ' + error.message,
        details: error.toString()
      });
    }
  }
});

// Proxy all other API requests to the backend
app.use('/api', async (req, res) => {
  const url = `http://localhost:5000${req.url}`;
  console.log(`Proxying ${req.method} request to: ${url}`);
  
  try {
    // Forward the request to the backend
    const response = await axios({
      method: req.method,
      url: url,
      data: req.body,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log(`Backend response for ${req.url}:`, response.status);
    
    // Return the backend response to the client
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error(`Error proxying ${req.url}:`, error.message);
    
    // If we have a response from the backend, forward it
    if (error.response) {
      console.error('Backend error response:', error.response.status, error.response.data);
      res.status(error.response.status).json(error.response.data);
    } else {
      // Otherwise, return a generic error
      res.status(500).json({ 
        message: 'Error connecting to backend: ' + error.message,
        details: error.toString()
      });
    }
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Open http://localhost:${PORT}/signup.html to access the signup page`);
  console.log(`Open http://localhost:${PORT}/signin.html to access the signin page`);
  console.log(`Open http://localhost:${PORT}/direct-test.html to access the test page`);
});
