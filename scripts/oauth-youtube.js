#!/usr/bin/env node
/**
 * YouTube OAuth Helper
 * Gets a fresh refresh token for YouTube API access
 *
 * Usage: node scripts/oauth-youtube.js
 *
 * This will:
 * 1. Start a local server on http://localhost:3000
 * 2. Open your browser to YouTube's OAuth consent screen
 * 3. After you authorize, receive the code and exchange for tokens
 * 4. Display the refresh token to add to your .env
 */

import { google } from 'googleapis';
import http from 'http';
import { URL } from 'url';
import 'dotenv/config';

const PORT = 3000;
const REDIRECT_URI = `http://localhost:${PORT}/oauth/callback`;

// YouTube OAuth scopes
const SCOPES = [
  'https://www.googleapis.com/auth/youtube.readonly', // Read YouTube data
  'https://www.googleapis.com/auth/youtube.force-ssl' // Access over SSL
];

console.log('=== YouTube OAuth Token Generator ===\n');

// Check for required credentials
const clientId = process.env.YOUTUBE_CLIENT_ID;
const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;

if (!clientId || !clientSecret) {
  console.error('❌ Missing credentials in .env:');
  console.error('   YOUTUBE_CLIENT_ID');
  console.error('   YOUTUBE_CLIENT_SECRET');
  console.error('\nGet these from: https://console.cloud.google.com/apis/credentials');
  process.exit(1);
}

// Create OAuth2 client
const oauth2Client = new google.auth.OAuth2(
  clientId,
  clientSecret,
  REDIRECT_URI
);

// Generate authorization URL
const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline', // Required to get refresh token
  scope: SCOPES,
  prompt: 'consent' // Force consent screen to get refresh token
});

console.log('🌐 Opening browser to YouTube authorization...\n');
console.log('If the browser doesn\'t open, visit this URL:\n');
console.log(authUrl);
console.log('\n');

// Create HTTP server to receive OAuth callback
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname === '/oauth/callback') {
    const code = url.searchParams.get('code');
    const error = url.searchParams.get('error');

    if (error) {
      res.writeHead(400, { 'Content-Type': 'text/html' });
      res.end(`<h1>❌ Authorization Failed</h1><p>Error: ${error}</p>`);
      console.error(`\n❌ Authorization failed: ${error}`);
      server.close();
      process.exit(1);
      return;
    }

    if (!code) {
      res.writeHead(400, { 'Content-Type': 'text/html' });
      res.end('<h1>❌ No authorization code received</h1>');
      console.error('\n❌ No authorization code received');
      server.close();
      process.exit(1);
      return;
    }

    try {
      // Exchange authorization code for tokens
      const { tokens } = await oauth2Client.getToken(code);
      oauth2Client.setCredentials(tokens);

      // Success response
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`
        <html>
          <body style="font-family: system-ui; padding: 2rem; max-width: 600px; margin: 0 auto;">
            <h1>✅ Success!</h1>
            <p>YouTube authorization complete. You can close this window.</p>
            <p>Check your terminal for the refresh token.</p>
          </body>
        </html>
      `);

      // Display tokens
      console.log('\n✅ Authorization successful!\n');
      console.log('=== Add this to your .env file ===\n');
      console.log(`YOUTUBE_REFRESH_TOKEN=${tokens.refresh_token}\n`);

      if (tokens.access_token) {
        console.log('Also received (temporary):');
        console.log(`Access Token: ${tokens.access_token}`);
        console.log(`Expires in: ${tokens.expiry_date ? new Date(tokens.expiry_date).toLocaleString() : 'N/A'}`);
      }

      console.log('\n✓ Done! Update your .env and restart the sync script.\n');

      // Close server
      setTimeout(() => {
        server.close();
        process.exit(0);
      }, 1000);

    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'text/html' });
      res.end(`<h1>❌ Token Exchange Failed</h1><p>${error.message}</p>`);
      console.error(`\n❌ Failed to exchange code for tokens: ${error.message}`);
      server.close();
      process.exit(1);
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  }
});

// Start server
server.listen(PORT, () => {
  console.log(`🚀 OAuth server running at http://localhost:${PORT}`);
  console.log('⏳ Waiting for authorization...\n');

  // Open browser (platform-specific)
  const open = process.platform === 'darwin' ? 'open' :
               process.platform === 'win32' ? 'start' :
               'xdg-open';

  import('child_process').then(({ exec }) => {
    exec(`${open} "${authUrl}"`);
  });
});

// Handle Ctrl+C
process.on('SIGINT', () => {
  console.log('\n\n❌ Cancelled by user');
  server.close();
  process.exit(0);
});
