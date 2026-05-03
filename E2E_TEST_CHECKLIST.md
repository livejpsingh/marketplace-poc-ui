# E2E Testing Checklist - Marketplace Auth System

## Pre-Test Setup

- [ ] Backend running on `http://localhost:8080`
- [ ] Frontend running on `http://localhost:5173`
- [ ] `.env` configured with correct `VITE_API_BASE_URL`
- [ ] CORS enabled on backend for `http://localhost:5173`
- [ ] Fresh database (optional but recommended)

---

## Phase 1: Registration Tests

### Test 1.1: Successful Buyer Registration
- [ ] Navigate to `/register`
- [ ] Fill form:
  - fullName: "John Buyer"
  - email: "buyer@test.com"
  - password: "password123"
  - role: BUYER
- [ ] Click Register
- **Expected**: Redirects to `/dashboard`, displays "Welcome, John Buyer!"

### Test 1.2: Successful Supplier Registration
- [ ] Navigate to `/register`
- [ ] Fill form:
  - fullName: "Jane Supplier"
  - email: "supplier@test.com"
  - password: "password456"
  - role: SUPPLIER
- [ ] Click Register
- **Expected**: Redirects to `/dashboard`, displays "Welcome, Jane Supplier!"

### Test 1.3: Registration Validation - Empty Fields
- [ ] Navigate to `/register`
- [ ] Leave all fields empty
- [ ] Click Register
- **Expected**: Inline validation errors appear, form doesn't submit

### Test 1.4: Registration Validation - Invalid Email
- [ ] Navigate to `/register`
- [ ] Fill form with email: "not-an-email"
- [ ] Click Register
- **Expected**: Email error message appears

### Test 1.5: Registration Validation - Short Password
- [ ] Navigate to `/register`
- [ ] Fill form with password: "12345" (less than 6 chars)
- [ ] Click Register
- **Expected**: Password error message appears

### Test 1.6: Registration Validation - Short Full Name
- [ ] Navigate to `/register`
- [ ] Fill form with fullName: "A" (less than 2 chars)
- [ ] Click Register
- **Expected**: Full name error message appears

### Test 1.7: Registration Validation - No Role Selected
- [ ] Navigate to `/register`
- [ ] Fill other fields correctly, leave role as default
- [ ] Click Register
- **Expected**: Role error message appears

### Test 1.8: Registration Error - Duplicate Email
- [ ] Create account with email "duplicate@test.com"
- [ ] Navigate to `/register` again
- [ ] Try to register with same email "duplicate@test.com"
- [ ] Click Register
- **Expected**: Error message "Email already exists" or similar

### Test 1.9: Loading State During Registration
- [ ] Intercept network request (slow network in DevTools)
- [ ] Fill form and click Register
- **Expected**: Button shows "Creating Account..." and is disabled

### Test 1.10: Form Persistence After Error
- [ ] Navigate to `/register` and fill form
- [ ] Cause validation error
- [ ] Fix that error
- **Expected**: Other fields retain values (except password which clears)

---

## Phase 2: Login Tests

### Test 2.1: Successful Buyer Login
- [ ] Navigate to `/login`
- [ ] Enter:
  - email: "buyer@test.com"
  - password: "password123"
- [ ] Click Sign In
- **Expected**: Redirects to `/dashboard`, shows buyer's name

### Test 2.2: Successful Supplier Login
- [ ] Navigate to `/login`
- [ ] Enter:
  - email: "supplier@test.com"
  - password: "password456"
- [ ] Click Sign In
- **Expected**: Redirects to `/dashboard`, shows supplier's name

### Test 2.3: Login Validation - Empty Fields
- [ ] Navigate to `/login`
- [ ] Leave fields empty
- [ ] Click Sign In
- **Expected**: Validation errors appear

### Test 2.4: Login Validation - Invalid Email Format
- [ ] Enter email: "invalid-email"
- [ ] Click Sign In
- **Expected**: Email error appears

### Test 2.5: Login Error - Invalid Credentials
- [ ] Enter:
  - email: "nonexistent@test.com"
  - password: "wrongpass"
- [ ] Click Sign In
- **Expected**: Error message "Invalid credentials" or similar

### Test 2.6: Login Error - Wrong Password
- [ ] Enter correct email but wrong password
- [ ] Click Sign In
- **Expected**: Error message appears

### Test 2.7: Loading State During Login
- [ ] Slow down network (DevTools)
- [ ] Enter credentials and click Sign In
- **Expected**: Button shows "Signing In..." and is disabled

### Test 2.8: Remember Location After Login
- [ ] Logout and clear localStorage
- [ ] Try to access `/buyer` directly
- [ ] Redirects to `/login` with state preserved
- [ ] Login with buyer account
- **Expected**: Redirects back to `/buyer` (not dashboard)

---

## Phase 3: Authentication Persistence

### Test 3.1: Token Persisted After Refresh
- [ ] Login with buyer account
- [ ] Open DevTools → Application → Local Storage
- [ ] Verify `authToken` and `authUser` are stored
- [ ] Refresh page (F5)
- **Expected**: Still logged in, no redirect to login

### Test 3.2: Auto-Restore on New Tab
- [ ] Login in one tab
- [ ] Open new tab with `localhost:5173/dashboard`
- **Expected**: Already logged in without entering credentials

### Test 3.3: Logout Clears Storage
- [ ] Login
- [ ] Click Logout
- [ ] Open DevTools → Application → Local Storage
- **Expected**: `authToken` and `authUser` are cleared

### Test 3.4: Logout Redirects to Login
- [ ] Login
- [ ] Click Logout
- **Expected**: Redirected to `/login`

---

## Phase 4: Role-Based Access Control

### Test 4.1: Buyer Can Access Buyer Dashboard
- [ ] Login with buyer account
- [ ] Navigate to `/buyer`
- **Expected**: Page loads successfully with buyer dashboard

### Test 4.2: Supplier Can Access Supplier Dashboard
- [ ] Login with supplier account
- [ ] Navigate to `/supplier`
- **Expected**: Page loads successfully with supplier dashboard

### Test 4.3: Buyer Cannot Access Supplier Dashboard
- [ ] Login with buyer account
- [ ] Navigate to `/supplier`
- **Expected**: Redirects to `/unauthorized` with "403 - Unauthorized"

### Test 4.4: Supplier Cannot Access Buyer Dashboard
- [ ] Login with supplier account
- [ ] Navigate to `/buyer`
- **Expected**: Redirects to `/unauthorized` with "403 - Unauthorized"

### Test 4.5: Unauthorized Page Shows Back Button
- [ ] Navigate to restricted role page
- [ ] On unauthorized page, click "Back to Dashboard"
- **Expected**: Returns to `/dashboard`

### Test 4.6: Unauthorized Page Shows Role Info
- [ ] Login with buyer
- [ ] Navigate to `/supplier`
- **Expected**: Unauthorized page displays or implied required role

---

## Phase 5: Protected Routes

### Test 5.1: Unauthenticated Access to Dashboard
- [ ] Clear localStorage
- [ ] Navigate to `/dashboard`
- **Expected**: Redirects to `/login`

### Test 5.2: Unauthenticated Access to Buyer Page
- [ ] Clear localStorage
- [ ] Navigate to `/buyer`
- **Expected**: Redirects to `/login`

### Test 5.3: Unauthenticated Access to Supplier Page
- [ ] Clear localStorage
- [ ] Navigate to `/supplier`
- **Expected**: Redirects to `/login`

### Test 5.4: All Links from Unauthorized
- [ ] Navigate to `/unauthorized` while logged in
- [ ] Click all buttons (Back, Logout)
- **Expected**: Navigate correctly

### Test 5.5: Loading State in Protected Routes
- [ ] Open DevTools Network tab and throttle
- [ ] Login with throttled network
- [ ] Navigate to `/dashboard` during auth check
- **Expected**: Shows "Loading..." message

---

## Phase 6: API Integration

### Test 6.1: Authorization Header Present
- [ ] Login
- [ ] Open DevTools → Network tab
- [ ] Navigate to `/buyer`
- [ ] Observe API requests
- **Expected**: `Authorization: Bearer <token>` header present

### Test 6.2: Buyer Dashboard API Call
- [ ] Login with buyer account
- [ ] Navigate to `/buyer`
- [ ] Check Network tab for `/api/buyer/dashboard` request
- **Expected**: Returns 200 with dashboard data

### Test 6.3: Supplier Dashboard API Call
- [ ] Login with supplier account
- [ ] Navigate to `/supplier`
- [ ] Check Network tab for `/api/supplier/dashboard` request
- **Expected**: Returns 200 with dashboard data

### Test 6.4: 403 Forbidden on Wrong Role
- [ ] Login with buyer
- [ ] Open Network tab
- [ ] Try to access supplier endpoint manually via console
- **Expected**: Gets 403 Forbidden response

### Test 6.5: 401 Handling - Expired Token
- [ ] Login
- [ ] Manually remove token from localStorage
- [ ] Navigate to protected page
- **Expected**: Auto-logout and redirect to `/login`

### Test 6.6: API Error Display
- [ ] Modify backend to return error on dashboard
- [ ] Navigate to dashboard page
- **Expected**: Error message displays

---

## Phase 7: UI/UX Tests

### Test 7.1: Form Submission Button State
- [ ] On login/register page, button enabled initially
- [ ] Click submit
- **Expected**: Button disabled during submission, shows loading text

### Test 7.2: Form Validation Messages Clear
- [ ] Enter invalid email, see error
- [ ] Clear and enter valid email
- **Expected**: Error disappears

### Test 7.3: Password Field Is Hidden
- [ ] On login/register page, password field
- **Expected**: Shows bullets/dots, not plain text

### Test 7.4: Responsive Layout on Mobile
- [ ] Resize browser to mobile size (375px)
- [ ] Test all pages
- **Expected**: Layout adjusts (single column, smaller buttons, etc.)

### Test 7.5: Links Navigate Correctly
- [ ] From login page, click "Create one" link
- **Expected**: Goes to register page
- [ ] From register page, click "Sign in" link
- **Expected**: Goes to login page

### Test 7.6: Logout Button in All Pages
- [ ] Login and check dashboard, buyer, supplier pages
- **Expected**: Logout button present on all pages

### Test 7.7: User Info Display on Dashboard
- [ ] Login
- [ ] Dashboard shows fullName, email, and roles correctly
- **Expected**: All info displayed correctly

---

## Phase 8: Edge Cases

### Test 8.1: Register Multiple Users
- [ ] Register 3 different accounts (different emails)
- [ ] Each should work independently
- **Expected**: All accounts created successfully

### Test 8.2: User with Multiple Roles
- [ ] If backend supports it, create user with BUYER + SUPPLIER roles
- [ ] Should see both quick links on dashboard
- **Expected**: Can access both /buyer and /supplier

### Test 8.3: Rapid Route Navigation
- [ ] Login
- [ ] Rapidly click dashboard → buyer → supplier → back
- **Expected**: No crashes, correct pages load

### Test 8.4: Long Session
- [ ] Login and keep browser open for extended time
- [ ] Try to use dashboard after 1+ hour
- **Expected**: Either still works or gracefully handles expired token

### Test 8.5: Browser Back Button After Login
- [ ] Navigate: register → login → dashboard
- [ ] Click browser back button
- **Expected**: Goes to login (should not show form if already logged in)

### Test 8.6: Multiple Concurrent Requests
- [ ] Quick navigation between pages with data fetching
- **Expected**: No race conditions, correct data displayed

---

## Phase 9: Error Recovery

### Test 9.1: Network Error During Login
- [ ] Go offline (DevTools Offline)
- [ ] Try to login
- **Expected**: Shows error, can retry after going online

### Test 9.2: Network Error During Data Fetch
- [ ] Go offline while on dashboard page
- [ ] Try to click any link that fetches data
- **Expected**: Shows error gracefully

### Test 9.3: Recovery from 401
- [ ] Manually delete token
- [ ] Trigger API call
- **Expected**: Auto-logout and redirects to login

### Test 9.4: Invalid Token Recovery
- [ ] Modify token in localStorage to invalid value
- [ ] Navigate to protected page
- **Expected**: Auto-logout and redirects

---

## Phase 10: Security Tests

### Test 10.1: No Sensitive Data in URL
- [ ] Check all redirects
- **Expected**: No tokens or passwords in URLs

### Test 10.2: No Sensitive Data in HTML
- [ ] Open page source
- **Expected**: No plain tokens or passwords visible

### Test 10.3: HTTPS Ready (Dev)
- [ ] Code should work with HTTPS in production
- **Expected**: No mixed content warnings expected

### Test 10.4: XSS Prevention
- [ ] Try to inject HTML in email field on register
- **Expected**: Sanitized or escaped, not executed

### Test 10.5: CSRF Prevention
- [ ] Ensure all state-changing requests use POST
- **Expected**: No GET requests that modify state

---

## Phase 11: Cross-Browser Testing

### Test 11.1: Chrome
- [ ] Test all flows in Chrome
- **Expected**: All tests pass

### Test 11.2: Firefox
- [ ] Test all flows in Firefox
- **Expected**: All tests pass

### Test 11.3: Safari
- [ ] Test all flows in Safari
- **Expected**: All tests pass

### Test 11.4: Edge
- [ ] Test all flows in Edge
- **Expected**: All tests pass

---

## Test Result Summary

| Phase | Total Tests | Passed | Failed | Notes |
|-------|------------|--------|--------|-------|
| 1. Registration | 10 | [ ] | [ ] | |
| 2. Login | 8 | [ ] | [ ] | |
| 3. Persistence | 4 | [ ] | [ ] | |
| 4. RBAC | 6 | [ ] | [ ] | |
| 5. Protected Routes | 5 | [ ] | [ ] | |
| 6. API Integration | 6 | [ ] | [ ] | |
| 7. UI/UX | 7 | [ ] | [ ] | |
| 8. Edge Cases | 6 | [ ] | [ ] | |
| 9. Error Recovery | 4 | [ ] | [ ] | |
| 10. Security | 5 | [ ] | [ ] | |
| 11. Cross-Browser | 4 | [ ] | [ ] | |

**Total: 65 Test Cases**

---

## Known Issues / Notes

- [ ] Issue: (List any known issues here)
- [ ] Note: (List any important notes here)

---

## Sign-Off

- **Tester Name**: ________________
- **Test Date**: ________________
- **Status**: [ ] PASS [ ] FAIL
- **Comments**: ________________________

