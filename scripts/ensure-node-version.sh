#!/bin/bash
# Ensure correct Node.js version is in PATH
# This solves better-sqlite3 native module version conflicts

# Add Homebrew bin to PATH (if it exists)
if [ -d "/opt/homebrew/bin" ]; then
  export PATH="/opt/homebrew/bin:$PATH"
fi

# Check if nvm is available and .nvmrc exists
if [ -s "$HOME/.nvm/nvm.sh" ] && [ -f ".nvmrc" ]; then
  # Load nvm
  . "$HOME/.nvm/nvm.sh"
  # Use version from .nvmrc
  nvm use
fi

# Print Node.js version for debugging
echo "Using Node.js: $(node --version)"
