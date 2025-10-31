# ReadFlow Installation Guide

## Prerequisites

**Chrome Version**: Chrome 128+ Canary (Dev or Beta channels)

**Enable Chrome Built-in AI:**
1. Open `chrome://flags/#optimization-guide-on-device-model`
2. Select **Enabled BypassPerfRequirement**
3. Open `chrome://flags/#prompt-api-for-gemini-nano`
4. Select **Enabled**
5. Restart Chrome

**Verify Gemini Nano Download:**
1. Open `chrome://components/`
2. Find "Optimization Guide On Device Model"
3. If version shows "0.0.0.0", click **Check for update**
4. Wait for download to complete (may take 5-10 minutes)

## Installation Steps

### Option 1: Load Unpacked Extension (Development)

1. **Download this repository:**
   ```bash
   git clone https://github.com/yourusername/readflow.git
   cd readflow
   ```

2. **Open Chrome Extensions page:**
   - Navigate to `chrome://extensions/`
   - Enable **Developer mode** (toggle in top-right)

3. **Load the extension:**
   - Click **Load unpacked**
   - Select the repository folder
   - ReadFlow icon should appear in your toolbar

### Option 2: Install from ZIP

1. **Download**: Get `readflow-submission.zip` from releases
2. **Extract**: Unzip to a permanent location (don't delete after loading!)
3. **Load unpacked**: Follow steps 2-3 from Option 1 above

## Verify Installation

1. Click the ReadFlow icon in your toolbar
2. Check API status indicators:
   - ✅ Green = API ready
   - ❌ Red = API not available (check prerequisites)

## Usage

### Text Simplification
1. Select any text on a webpage
2. Right-click → **Simplify with ReadFlow**
3. View simplified text in modal

### Summarization
1. Select text (paragraph or article)
2. Right-click → **Summarize with ReadFlow**
3. View key points in modal

### Translation
1. Select text
2. Right-click → **Translate with ReadFlow**
3. View translation in modal

## Troubleshooting

### "Chrome Built-in AI not available" Error

**Check Chrome version:**
```
chrome://version/
```
Must be 128.0.6545.0 or higher

**Verify flags are enabled:**
- `chrome://flags/#optimization-guide-on-device-model` = Enabled BypassPerfRequirement
- `chrome://flags/#prompt-api-for-gemini-nano` = Enabled

**Check model download:**
- Go to `chrome://components/`
- "Optimization Guide On Device Model" should NOT be "0.0.0.0"
- If it is, click "Check for update" and wait

### Extension Not Loading

**Clear browser cache:**
1. Go to `chrome://extensions/`
2. Find ReadFlow
3. Click **Remove**
4. Restart Chrome
5. Re-install using steps above

**Check console errors:**
1. Go to `chrome://extensions/`
2. Find ReadFlow
3. Click **Service Worker** or **Inspect views**
4. Check Console for errors

### APIs Not Responding

**Restart service worker:**
1. Go to `chrome://extensions/`
2. Find ReadFlow
3. Click **Service worker** link
4. In DevTools console: `chrome.runtime.reload()`

### Still Having Issues?

Open a GitHub issue with:
- Chrome version (`chrome://version/`)
- Error messages from DevTools console
- Steps to reproduce

## System Requirements

- **OS**: Windows 10+, macOS 11+, or Linux
- **RAM**: 8GB minimum (16GB recommended for Gemini Nano)
- **Storage**: 2GB free space (for model files)
- **Chrome**: Canary 128+ with flags enabled

## Privacy Notice

ReadFlow processes all text **100% on-device** using Chrome's local Gemini Nano model:
- ✅ No data sent to cloud
- ✅ No external API calls
- ✅ No tracking or analytics
- ✅ No data collection
- ✅ Your text stays on your computer

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/readflow/issues)
- **Documentation**: [README.md](README.md)
- **Chrome AI Challenge**: Built for [Google Chrome Built-in AI Challenge 2025](https://googlechromeai2025.devpost.com/)
