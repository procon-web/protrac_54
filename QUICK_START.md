# ProTrac Quick Start Guide

## 🚀 Get Running in 5 Minutes

### Step 1: Fix app.json (REQUIRED)

Open `app.json` and make these two changes:

**Change 1** - Around line 8, add SDK version:
```json
"userInterfaceStyle": "automatic",
"sdkVersion": "53.0.0",              ← ADD THIS
"runtimeVersion": {                  ← ADD THIS
  "policy": "appVersion"             ← ADD THIS
},                                   ← ADD THIS
"newArchEnabled": false,
```

**Change 2** - Around line 113, simplify notifications:
```json
[
  "expo-notifications",
  {
    "color": "#ffffff",
    "defaultChannel": "default"
  }
],
```
(Remove the icon and sounds lines)

### Step 2: Clear and Restart
```bash
rm -rf .expo
bun start
```

### Step 3: Test on Device
1. Delete Expo Go app
2. Reinstall Expo Go (version 54)
3. Scan QR code
4. Login with: demo@protrac.com / demo123

---

## ✅ That's It!

All three previews should now work:
- 🌐 Web preview (rork.com)
- 📱 iOS preview (Expo Go)
- 🤖 Android preview (Expo Go)

---

## 📖 Full Documentation

- **Full Fix Details**: `CRITICAL_FIX_REQUIRED.md`
- **Production Guide**: `PRODUCTION_READINESS.md`
- **Health Check**: `APP_HEALTH_CHECK.md`
- **Rebuild Summary**: `REBUILD_SUMMARY.md`

---

## 🎯 Demo Credentials

```
Regular User:
  Email: demo@protrac.com
  Password: demo123

Superuser:
  Email: superuser@demo.com
  Password: 123456
```

---

## 🆘 Still Having Issues?

1. Make sure app.json is saved
2. Check Expo Go is version 54 (not 53)
3. Try: `rm -rf node_modules && bun install`
4. Restart your computer (clears all caches)

---

**Status**: ✅ Ready to test (after app.json fix)
