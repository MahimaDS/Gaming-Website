// Simple Express server to serve static files and proxy API requests
const express = require('express');
const path = require('path');
const http = require('http');

const app = express();
const PORT = 3030;

// Serve static files from the current directory
app.use(express.static(path.join(__dirname)));

// Parse JSON bodies
app.use(express.json());

// Proxy API requests to the backend
app.use('/api', (req, res) => {
  console.log(`Proxying ${req.method} request to: ${req.url}`);
  console.log('Request body:', req.body);
  
  // Create options for the proxy request
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: req.url,
    method: req.method,
    headers: {
      'Content-Type': 'application/json',
      ...req.headers,
      host: 'localhost:5000'
    }
  };
  
  console.log('Proxy request options:', options);
  
  // Create the proxy request
  const proxyReq = http.request(options, (proxyRes) => {
    console.log(`Backend responded with status: ${proxyRes.statusCode}`);
    console.log('Backend response headers:', proxyRes.headers);
    
    // Set the status code and headers from the proxy response
    res.status(proxyRes.statusCode);
    Object.keys(proxyRes.headers).forEach(key => {
      res.setHeader(key, proxyRes.headers[key]);
    });
    
    // Collect the response data
    let responseData = '';
    proxyRes.on('data', (chunk) => {
      responseData += chunk;
    });
    
    // When the response is complete
    proxyRes.on('end', () => {
      console.log('Backend response data:', responseData);
      res.end(responseData);
    });
  });
  
  // Handle errors
  proxyReq.on('error', (error) => {
    console.error('Proxy error:', error.message);
    console.error('Error details:', error);
    res.status(502).json({ message: 'Error connecting to backend: ' + error.message });
  });
  
  // If there's a request body, write it to the proxy request
  if (req.body && Object.keys(req.body).length > 0) {
    const bodyData = JSON.stringify(req.body);
    console.log('Sending request body:', bodyData);
    proxyReq.write(bodyData);
  }
  
  // End the proxy request
  proxyReq.end();
});


// Start the server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Open http://localhost:${PORT}/signup.html to access the signup page`);
  console.log(`Open http://localhost:${PORT}/signin.html to access the signin page`);
});
