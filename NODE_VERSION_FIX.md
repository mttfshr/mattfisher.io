# Fixing better-sqlite3 Version Conflicts

## The Problem

You're seeing this error:
```
Error: The module '.../better-sqlite3/build/Release/better_sqlite3.node'
was compiled against a different Node.js version using NODE_MODULE_VERSION 137.
This version of Node.js requires NODE_MODULE_VERSION 131.
```

This happens because:
1. You have multiple Node.js installations (Homebrew, nvm, system)
2. npm is using a different Node.js version than the one that compiled better-sqlite3
3. Native modules like better-sqlite3 must be compiled for the exact Node.js version in use

## Quick Fix

Run this whenever you see the error:
```bash
npm rebuild better-sqlite3
npm run dev
```

## Permanent Fix

### Option 1: Update Your Shell Profile (Recommended)

Add Homebrew's bin directory to your PATH **first** in your shell profile:

**For zsh** (`~/.zshrc`):
```bash
export PATH="/opt/homebrew/bin:$PATH"
```

**For bash** (`~/.bash_profile` or `~/.bashrc`):
```bash
export PATH="/opt/homebrew/bin:$PATH"
```

Then restart your terminal or run:
```bash
source ~/.zshrc  # or source ~/.bash_profile
```

### Option 2: Use nvm (Node Version Manager)

1. Install nvm:
   ```bash
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
   ```

2. Install Node.js v24:
   ```bash
   nvm install 24
   nvm use 24
   ```

3. The project has a `.nvmrc` file, so nvm will automatically use the correct version:
   ```bash
   nvm use  # reads .nvmrc automatically
   ```

## What We've Done

1. **Added `postinstall` script**: Automatically rebuilds better-sqlite3 after `npm install`
2. **Added `.nvmrc`**: Locks Node.js version to 24.10.0 for consistency
3. **Added `engines` field**: Documents required Node.js version in package.json

## Checking Your Setup

Run this to see which Node.js version you're using:
```bash
node --version
which node
```

Should show:
```
v24.10.0 (or similar)
/opt/homebrew/bin/node
```

If you see a different version or path, your shell isn't using Homebrew's Node.js.
