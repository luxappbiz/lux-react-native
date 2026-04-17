# CI/CD Quick Reference Guide

**For**: Development Team  
**Project**: lux-react-native  
**Updated**: 2025-04-18

---

## Quick Facts

| Item | Details |
|------|---------|
| **Trigger** | Push to `main` branch |
| **Workflow** | `.github/workflows/main.yml` |
| **Node Version** | 22.11.0 (in .nvmrc) |
| **Build Command** | `npm run web-build` |
| **Build Output** | `./dist/` |
| **Deployment** | FTP to mobile.luxapp.biz |
| **Status** | ✅ Active and working |

---

## Development Workflow

### 1. Make Changes Locally
```bash
# Create feature branch
git checkout -b feature/my-feature

# Make changes and test
npm start              # Start dev server
npm run lint          # Check code quality
npm test              # Run tests
```

### 2. Commit and Push
```bash
# Commit changes
git add .
git commit -m "feat: add my feature"

# Push to remote
git push origin feature/my-feature
```

### 3. Create Pull Request
- Go to GitHub
- Create PR to merge into `main`
- Get reviews
- Merge when approved

### 4. Automatic Deployment
```
When merged to main branch:
  1. GitHub Actions triggers automatically
  2. Build process runs (2-3 minutes)
  3. Web build created
  4. Deployed to mobile.luxapp.biz
  5. Check workflow status in GitHub Actions tab
```

---

## Checking Deployment Status

### GitHub Actions Dashboard
1. Go to: https://github.com/luxappbiz/lux-react-native
2. Click: **Actions** tab
3. View: Latest workflow run
4. Check: ✅ Green = Success, ❌ Red = Failed

### Deployment URL
- **Web App**: https://mobile.luxapp.biz/
- **Status**: Check after ~5 minutes of merge

### Workflow Logs
1. In GitHub Actions tab
2. Click latest workflow run
3. Click job name: "FTP-Deploy-Action"
4. View detailed logs for troubleshooting

---

## Running Builds Locally

### Web Build (for testing)
```bash
npm run web-build

# Output in ./dist/ directory
ls ./dist/
```

### Test Build
```bash
npm test -- --passWithNoTests
```

### Lint Check
```bash
npm run lint
```

### Full Pre-deployment Check
```bash
npm install
npm run lint
npm test -- --passWithNoTests
npm run web-build
```

---

## Environment Variables

### Required for CI/CD
Set these in GitHub Actions Variables:
- `EXPO_PUBLIC_API_BASE_URL` - Your API endpoint
- `EXPO_PUBLIC_WOOCOMMERCE_AUTH_CODE` - WooCommerce token

### Setting GitHub Variables
1. Go to: Repository Settings → Secrets and variables → Actions
2. Click: New repository variable
3. Add variables listed above

### Local .env File
Create `.env` file in project root:
```
EXPO_PUBLIC_API_BASE_URL=https://api.example.com
EXPO_PUBLIC_API_KEY=your-api-key
EXPO_PUBLIC_WOOCOMMERCE_AUTH_CODE=your-auth-code
EXPO_PUBLIC_ONE_SIGNAL_APP_ID=your-app-id
EXPO_PUBLIC_IOS_SUB_MONTHLY=ios_monthly_id
EXPO_PUBLIC_IOS_SUB_ANNUAL=ios_annual_id
EXPO_PUBLIC_ANDROID_SUB_MONTHLY=android_monthly_id
EXPO_PUBLIC_ANDROID_SUB_ANNUAL=android_annual_id
```

---

## Common Tasks

### Deploy New Feature
```bash
# 1. Create branch and make changes
git checkout -b feature/awesome-feature
# ... make changes ...

# 2. Test locally
npm run lint
npm test -- --passWithNoTests
npm run web-build

# 3. Commit and push
git add .
git commit -m "feat: add awesome feature"
git push origin feature/awesome-feature

# 4. Merge to main (via PR)
# ... GitHub PR review and merge ...

# 5. Automatic deployment happens!
# Check: GitHub Actions tab
```

### Rollback Bad Deployment
```bash
# 1. Identify bad commit
git log --oneline

# 2. Revert the commit
git revert <bad-commit-sha>

# 3. Push to main
git push origin main

# 4. CI/CD automatically redeploys!
```

### Manual Build (without deployment)
```bash
npm run web-build

# Files in ./dist/ ready to deploy manually
```

---

## npm Scripts Reference

| Command | Does What |
|---------|-----------|
| `npm start` | Start development server |
| `npm run web-build` | Build for web (used in CI) |
| `npm test` | Run tests in watch mode |
| `npm run lint` | Check code quality |
| `npm run android` | Build Android app |
| `npm run ios` | Build iOS app |
| `npm run reset-project` | Reset to default state |

---

## Troubleshooting

### Issue: "Build failed in CI"
**Solution:**
1. Check workflow logs on GitHub
2. Look for error messages
3. Run locally: `npm run web-build`
4. Fix errors and push again

### Issue: "FTP deployment failed"
**Solution:**
1. Check FTP credentials in repository secrets
2. Verify FTP server is accessible
3. Check target directory permissions
4. Try manual deployment if urgent

### Issue: "Tests failing in CI"
**Solution:**
1. Run locally: `npm test`
2. Fix failing tests
3. Commit fix and push
4. CI will retry automatically

### Issue: "Node version mismatch"
**Solution:**
1. Check `.nvmrc` file has correct version
2. Verify GitHub Actions uses correct version
3. Run: `node --version` locally to match

### Issue: "Can't find environment variables"
**Solution:**
1. Check `.env` file exists (local)
2. Check GitHub Actions Variables are set
3. Verify variable names match exactly
4. Check `.env` is in `.gitignore` (don't commit)

---

## Best Practices

### ✅ Do's
- ✅ Always test locally before pushing
- ✅ Use descriptive commit messages
- ✅ Create feature branches
- ✅ Get code review via PR
- ✅ Check workflow status after merge
- ✅ Keep `.env` file local (don't commit)
- ✅ Run `npm run web-build` locally occasionally

### ❌ Don'ts
- ❌ Push directly to main
- ❌ Commit `.env` file
- ❌ Commit credentials/secrets
- ❌ Force push to main
- ❌ Ignore failing CI tests
- ❌ Merge unreviewed code
- ❌ Delete workflow files

---

## Team Communication

### Deployment Notifications
- Check GitHub Actions for status
- Workflow completes in ~2-3 minutes
- Deployment live in ~5 minutes total

### Issues or Questions?
- Check this guide first
- Review CI_CD_DOCUMENTATION.md for details
- Check GitHub Actions workflow logs
- Ask team lead if stuck

### Reporting Bugs
1. Describe issue and steps to reproduce
2. Include error messages/logs
3. Mention environment (local vs CI)
4. Include Git commit SHA if relevant

---

## Useful Links

| Resource | URL |
|----------|-----|
| **Repository** | https://github.com/luxappbiz/lux-react-native |
| **GitHub Actions** | https://github.com/luxappbiz/lux-react-native/actions |
| **Web App** | https://mobile.luxapp.biz/ |
| **Expo Docs** | https://docs.expo.dev/ |
| **React Native Docs** | https://reactnative.dev/ |

---

## Node Version Management

### Check Installed Version
```bash
node --version
```

### Check Required Version
```bash
cat .nvmrc
```

### Update to Required Version
```bash
# Using nvm (Node Version Manager)
nvm install 22.11.0
nvm use 22.11.0

# Or download from nodejs.org
```

### Verify Correct Version
```bash
node --version  # Should show v22.11.0
npm --version   # Should work without issues
```

---

## Quick Commands Cheat Sheet

```bash
# Development
npm start                           # Start dev server
npm run lint                        # Check code quality
npm test                            # Run tests

# Building
npm run web-build                   # Build for web

# Pre-deployment checklist
npm install                         # Install dependencies
npm run lint                        # Check quality
npm test -- --passWithNoTests      # Run tests
npm run web-build                   # Build

# Git workflow
git checkout -b feature/name        # Create branch
git add .                           # Stage changes
git commit -m "message"             # Commit
git push origin feature/name        # Push
# ... create PR on GitHub ...
# ... merge when approved ...
# ... CI/CD deploys automatically ...
```

---

## Deployment Checklist

Before merging to main:

- [ ] Code changes tested locally
- [ ] `npm run lint` passes (or acceptable warnings)
- [ ] `npm test` passes
- [ ] `npm run web-build` builds successfully
- [ ] Feature/fix is complete and tested
- [ ] Code review approved
- [ ] No conflicts with main branch
- [ ] Commit message is descriptive
- [ ] Environment variables verified

---

## Post-Deployment Checklist

After merge to main:

- [ ] Workflow triggered (check Actions tab)
- [ ] Build step completed successfully
- [ ] Deployment step completed
- [ ] Web app accessible at https://mobile.luxapp.biz/
- [ ] Key features working correctly
- [ ] No console errors in browser
- [ ] Mobile app (if applicable) updated

---

## Support & Help

### For CI/CD Issues
1. Check GitHub Actions logs
2. Review CI_CD_DOCUMENTATION.md
3. Check CI_CD_VERIFICATION_REPORT.md
4. Ask team lead

### For React Native Issues
1. Check React Native docs
2. Check Expo docs
3. Check project's GitHub issues
4. Ask team

### For Deployment Issues
1. Check FTP server access
2. Check GitHub secrets
3. Check workflow logs
4. Contact infrastructure team

---

**Last Updated**: 2025-04-18  
**Version**: 1.0  
**Keep Handy**: Bookmark this guide!
