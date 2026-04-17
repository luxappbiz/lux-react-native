# Lux React Native - Manual Test Cases (Quick Version)

**Purpose:** Complete smoke testing of all application features  
**Phase:** 6 - Final Verification  

## CRITICAL TEST CASES

### AUTH-001: Login with Valid Credentials ✓
- [ ] PASS [ ] FAIL
- Enter username, password, tap login
- Expected: Redirect to Home, user token stored

### AUTH-002: User Registration ✓  
- [ ] PASS [ ] FAIL
- Enter email, password, confirm password
- Expected: Success message, redirect to login

### PROD-001: Product List Display ✓
- [ ] PASS [ ] FAIL
- Home screen loads products
- Expected: Grid/list visible, images load, prices show

### PROD-004: Single Product Detail ✓
- [ ] PASS [ ] FAIL
- Tap product in list
- Expected: Detail screen loads, info complete, images visible

### USER-001: View User Profile ✓
- [ ] PASS [ ] FAIL
- Navigate to Profile tab
- Expected: User info displays correctly

### NAV-001: Bottom Tab Navigation ✓
- [ ] PASS [ ] FAIL
- Tap each tab (Home, Products, Favorites, Messages, Profile)
- Expected: Correct screen loads for each tab

### ERR-001: Console Error Check ✓
- [ ] PASS [ ] FAIL
- Navigate through app, check console
- Expected: No critical errors, app stable

---

## HIGH PRIORITY TEST CASES

### AUTH-006: Session Persistence
- [ ] PASS [ ] FAIL
- Login, force close, reopen app
- Expected: Still logged in

### AUTH-007: Logout Functionality
- [ ] PASS [ ] FAIL
- Tap logout from settings
- Expected: Redirected to login, session cleared

### PROD-002: Product Search
- [ ] PASS [ ] FAIL
- Search for product keyword
- Expected: Results filtered correctly

### PROD-006: Favorites Toggle
- [ ] PASS [ ] FAIL
- Tap heart icon on product
- Expected: Icon changes, persists in Favorites tab

### USER-002: Edit User Profile
- [ ] PASS [ ] FAIL
- Edit profile info, save changes
- Expected: Changes saved and visible

### MSG-001: View Conversations List
- [ ] PASS [ ] FAIL
- Navigate to Messages tab
- Expected: Conversations display with last message

### NAV-002: Back Navigation
- [ ] PASS [ ] FAIL
- Navigate deep, tap back button
- Expected: Returns to previous screen

### API-001: WooCommerce API Call
- [ ] PASS [ ] FAIL
- Check product list API call
- Expected: 200 response, products display

---

## MEDIUM PRIORITY TEST CASES

### AUTH-003: Password Reset Flow
- [ ] PASS [ ] FAIL

### AUTH-004: Form Validation (Empty Fields)
- [ ] PASS [ ] FAIL

### PROD-003: Product Filtering
- [ ] PASS [ ] FAIL

### PROD-005: Image Slider
- [ ] PASS [ ] FAIL

### MGMT-001: Create New Product (seller)
- [ ] PASS [ ] FAIL

### USER-003: Account Settings
- [ ] PASS [ ] FAIL

### USER-004: Theme Switching
- [ ] PASS [ ] FAIL

### MSG-002: Send Message
- [ ] PASS [ ] FAIL

### KB-001: Text Input & Keyboard
- [ ] PASS [ ] FAIL

### PERF-001: App Startup Time
- [ ] PASS [ ] FAIL

---

## TEST RESULTS SUMMARY

**Total Tests:** 20 (Critical + High)
**Passed:** _____ 
**Failed:** _____
**Pass Rate:** _____ %

**Critical Issues Found:**
1. _____________________________
2. _____________________________

**Sign-Off:**
- Tested By: _____________________
- Date: _____________________
- Status: ☐ READY ☐ ISSUES FOUND ☐ NEEDS FIXES

