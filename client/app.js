const express = require('express');
const path = require('path');
const webpack = require('webpack');
const webpackDevMiddleware = require('webpack-dev-middleware');
const webpackConfig = require('./webpack.config');

const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Webpack configuration for development
if (process.env.NODE_ENV !== 'production') {
  const compiler = webpack(webpackConfig);
  
  // Use webpack dev middleware
  app.use(
    webpackDevMiddleware(compiler, {
      publicPath: webpackConfig.output.publicPath,
      stats: {
        colors: true,
        chunks: false,
      },
    })
  );

  // Wait for webpack to finish initial compilation
  compiler.hooks.done.tap('done', () => {
    console.log('Webpack compilation complete');
  });
} else {
  // Serve static files from dist directory in production
  app.use(express.static(path.join(__dirname, 'dist')));
}

// API proxy to backend (optional - you can also configure CORS on backend)
app.use('/api', (req, res, next) => {
  // In production, you might want to proxy requests to backend
  // For now, we'll let the frontend make direct requests
  next();
});

// Serve index.html for all routes (SPA routing)
app.get('*', (req, res) => {
  if (process.env.NODE_ENV !== 'production') {
    // In development, webpack dev middleware handles this
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  } else {
    // In production, serve from dist
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 Client server running on http://localhost:${PORT}`);
  console.log(`📡 Make sure the backend server is running on port 5000\n`);
});

