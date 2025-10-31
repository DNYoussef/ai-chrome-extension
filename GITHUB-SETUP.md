# GitHub Repository Setup Instructions

## Quick Setup (5 minutes)

### Step 1: Create GitHub Repository

1. **Go to GitHub**: https://github.com/new
2. **Repository name**: `readflow`
3. **Description**: `Privacy-first AI reading assistant for neurodivergent users - Chrome AI Challenge 2025`
4. **Visibility**: ✅ **Public** (required for Devpost)
5. **Initialize**: ❌ Do NOT initialize with README (we already have files)
6. Click **Create repository**

### Step 2: Push Code to GitHub

GitHub will show you commands. Use these instead:

```bash
cd "C:\Users\17175\Desktop\ai-chrome-extension"

# Add the remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/readflow.git

# Push to GitHub
git push -u origin main
```

If it says branch is called `master` instead of `main`, use:
```bash
git branch -M main
git push -u origin main
```

### Step 3: Verify Repository is Public

1. Go to your repository: `https://github.com/YOUR_USERNAME/readflow`
2. Check upper-right corner shows **Public** badge
3. Click **Settings** → **General**
4. Under "Danger Zone", verify it's not private

### Step 4: Update Devpost Submission

Use this URL for your Devpost submission:
```
https://github.com/YOUR_USERNAME/readflow
```

## Troubleshooting

### Authentication Required

GitHub will prompt for credentials. Options:

**Option A: Personal Access Token (Recommended)**
1. Go to https://github.com/settings/tokens
2. Click **Generate new token** → **Classic**
3. Name: "ReadFlow Submission"
4. Expiration: 7 days
5. Scopes: ✅ `repo` (full control)
6. Click **Generate token**
7. Copy the token (you won't see it again!)
8. Use token as password when pushing

**Option B: GitHub CLI**
```bash
# Install GitHub CLI: https://cli.github.com/
gh auth login
gh repo create readflow --public --source=. --remote=origin --push
```

**Option C: GitHub Desktop**
1. Download: https://desktop.github.com/
2. File → Add Local Repository
3. Select `C:\Users\17175\Desktop\ai-chrome-extension`
4. Repository → Push
5. Publish to GitHub (set as Public)

### "Permission denied" Error

Make sure you're using:
- Your GitHub username (not email)
- Personal access token (not password)

### "Remote already exists" Error

```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/readflow.git
git push -u origin main
```

### Wrong Branch Name

```bash
# Rename current branch to main
git branch -M main

# Push to main
git push -u origin main
```

## What Gets Pushed

These files will be in your public repository:

✅ **Essential:**
- `manifest.json` - Extension configuration
- `LICENSE` - MIT License
- `README.md` - Project overview
- `INSTALLATION.md` - Setup instructions
- `package.json` - Dependencies

✅ **Source Code:**
- `src/background/` - Service worker and AI APIs
- `src/content/` - Content scripts and UI
- `src/popup/` - Extension popup
- `src/options/` - Settings page
- `src/lib/` - Utilities and providers

✅ **Icons:**
- `icons/` - Extension icons (16px, 48px, 128px)

✅ **Tests:**
- `tests/` - Test suite
- `jest.config.js` - Test configuration
- `.babelrc` - Babel config

✅ **Build Scripts:**
- `scripts/create-professional-icon.js`
- `scripts/create-submission-package.js`

❌ **Excluded (in .gitignore):**
- `node_modules/` - Dependencies (auto-install)
- `CLAUDE.md` - Local configuration
- `.claude/` - Development scaffolding
- `readflow-submission.zip` - Build artifact
- `screenshots/` - Already on Devpost

## Repository Settings

After pushing, configure these on GitHub:

### Topics (Repository Tags)
Add these topics to help discovery:
- `chrome-extension`
- `chrome-built-in-ai`
- `gemini-nano`
- `accessibility`
- `privacy-first`
- `manifest-v3`
- `chrome-ai-challenge`

**How to add:**
1. Go to repository homepage
2. Click ⚙️ next to "About"
3. Add topics above
4. Save changes

### Repository Description

Use this description:
```
🧠 Privacy-first AI reading assistant for neurodivergent users. Uses Chrome Built-in AI (Gemini Nano) for on-device text simplification, summarization, and translation. Built for Google Chrome Built-in AI Challenge 2025.
```

### README Preview

Make sure README.md displays correctly:
1. Go to repository homepage
2. Scroll down to see README preview
3. Verify badges, screenshots, and links work

## After Setup Complete

Update Devpost submission with:
- **GitHub Repository URL**: `https://github.com/YOUR_USERNAME/readflow`
- **Try it out**: Link to INSTALLATION.md

Your repository is now ready for Devpost submission! ✅
