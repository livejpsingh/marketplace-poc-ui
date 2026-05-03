# Quick Start Runbook - Marketplace POC

## 5-Minute Setup

### Prerequisites
- Node.js 16+ installed
- Spring Boot backend running on `http://localhost:8080`
- Backend configured with CORS for `http://localhost:5173`

### Step 1: Install Dependencies (1 min)
```bash
cd marketplace-poc-ui
npm install
```

### Step 2: Configure Environment (30 sec)
Edit `.env`:
```
VITE_API_BASE_URL=http://localhost:8080
VITE_APP_NAME=Marketplace POC
```

### Step 3: Start Dev Server (30 sec)
```bash
npm run dev
```

Frontend accessible at: `http://localhost:5173`

### Step 4: Test Registration (1 min)
1. Navigate to `http://localhost:5173`
2. Click "Create one" or go to `/register`
3. Fill form:
   - Full Name: Test User
   - Email: test@example.com
   - Password: password123
   - Role: BUYER
4. Click Register
5. Should redirect to Dashboard

### Step 5: Test Login (1 min)
1. Click Logout
2. Go to `/login`
3. Enter: test@example.com / password123
4. Should redirect to Dashboard

---

## Detailed Runbook

### Setup Phase

#### Backend Preparation
```bash
# 1. Start Spring Boot backend
./mvnw spring-boot:run

# OR if running from JAR
java -jar target/auth-service.jar

# 2. Verify backend is running
curl http://localhost:8080/api/auth/register
# Should return 400 (missing body) not connection error
```

#### Frontend Setup
```bash
# 1. Navigate to project
cd marketplace-poc-ui

# 2. Install dependencies
npm install

# 3. Verify node_modules installed
ls node_modules | grep react-router-dom

# 4. Update .env if needed
# VITE_API_BASE_URL should point to backend
```

#### Start Services
```bash
# Terminal 1: Backend
cd spring-boot-project
./mvnw spring-boot:run

# Terminal 2: Frontend
cd marketplace-poc-ui
npm run dev
```

### Testing Phase

#### Basic Flow (5 minutes)
```
1. Open http://localhost:5173
   → Should redirect to /login

2. Click "Create one" → Register page
   - Fill: John, john@test.com, password123, BUYER
   - Click Register
   → Should see Dashboard with "Welcome, John"

3. Verify user info on dashboard
   - Should see email: john@test.com
   - Should see role: BUYER
   - Should see "Buyer Dashboard" quick link

4. Click "Buyer Dashboard"
   → Should load /buyer page
   → Should show data from /api/buyer/dashboard

5. Click Back → Dashboard

6. Click Logout
   → Should redirect to /login
   → localStorage should be cleared
```

#### Role-Based Access Control (3 minutes)
```
1. Create two accounts:
   - Account A: role=BUYER, email=buyer@test.com
   - Account B: role=SUPPLIER, email=supplier@test.com

2. Login as Account A (BUYER)
   → See "Buyer Dashboard" link (visible)
   → See "Supplier Dashboard" link (not visible or disabled)

3. Try to access /supplier directly
   → Redirected to /unauthorized
   → Shows "403 - Unauthorized"

4. Logout, login as Account B (SUPPLIER)
   → See "Supplier Dashboard" link (visible)
   → See "Buyer Dashboard" link (not visible)

5. Try to access /buyer directly
   → Redirected to /unauthorized
```

#### Error Scenarios (5 minutes)
```
1. Invalid Login
   - Email: wrong@test.com
   - Password: wrong
   → Shows "Invalid credentials" error
   → Stay on login page

2. Duplicate Registration
   - Try to register with john@test.com again
   → Shows error (duplicate email)
   → Stay on register page

3. Session Timeout (simulated)
   - Clear localStorage manually
   - Try to access /buyer
   → Redirected to /login

4. CORS Error (if backend not configured)
   - Check browser console
   → Should NOT see CORS errors
   → If you see CORS errors, backend needs CORS config
```

### Deployment Phase

#### Production Build
```bash
# Build optimized bundle
npm run build

# Output: dist/ folder
# Size: ~370KB (uncompressed), ~115KB (gzipped)

# Preview production build locally
npm run preview

# Runs on http://localhost:4173
```

#### Deployment Options

**Option 1: Static Host (Vercel, Netlify, GitHub Pages)**
```bash
npm run build
# Upload dist/ folder to hosting service
```

**Option 2: Docker**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "preview"]
```

**Option 3: Node.js Server**
```bash
npm run build
npm install -g serve
serve -s dist -l 5173
```

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   React Frontend                    │
│           (localhost:5173 / Production)             │
└────────────────────┬────────────────────────────────┘
                     │
         ┌───────────┴──────────────┐
         │                          │
    ┌────▼─────┐            ┌──────▼────┐
    │ Public   │            │ Protected │
    │ Routes   │            │ Routes    │
    ├──────────┤            ├───────────┤
    │ /login   │            │ /dashboard│
    │ /register│            │ /buyer    │
    │          │            │ /supplier │
    └────┬─────┘            └──────┬────┘
         │                         │
         │      ┌──────────────────┘
         │      │
         └──────┼─────────────────────────────────┐
                │                                 │
           ┌────▼──────────────────────────────┐  │
           │      API Client (axios)           │  │
           ├────────────────────────────────────┤  │
           │ • Bearer Token Injection           │  │
           │ • 401 Auto-Logout                 │  │
           │ • Error Handling                  │  │
           └────────┬──────────────────────────┘  │
                    │                             │
         ┌──────────┴────────────┬────────────────┘
         │                       │
    ┌────▼──────┐        ┌──────▼───────┐
    │ Auth API  │        │ Resource API │
    ├───────────┤        ├──────────────┤
    │ register  │        │ /buyer/      │
    │ login     │        │ /supplier/   │
    │ logout    │        │              │
    └────┬──────┘        └──────┬───────┘
         │                      │
         └──────────┬───────────┘
                    │
            ┌───────▼────────────┐
            │ Spring Boot        │
            │ Backend            │
            │ (localhost:8080)   │
            └────────────────────┘
```

---

## File Structure

```
marketplace-poc-ui/
├── src/
│   ├── api/
│   │   └── client.ts           # Axios instance + API endpoints
│   ├── auth/
│   │   └── AuthContext.tsx     # Auth state management
│   ├── pages/
│   │   ├── LoginPage.tsx       # Login form
│   │   ├── RegisterPage.tsx    # Register form
│   │   ├── DashboardPage.tsx   # User dashboard
│   │   ├── BuyerPage.tsx       # Buyer dashboard
│   │   ├── SupplierPage.tsx    # Supplier dashboard
│   │   ├── UnauthorizedPage.tsx# 403 error page
│   │   └── index.ts            # Exports
│   ├── routes/
│   │   └── ProtectedRoute.tsx  # Route guards
│   ├── types/
│   │   └── index.ts            # TypeScript types
│   ├── utils/
│   │   └── validation.ts       # Zod schemas + validation
│   ├── styles/
│   │   ├── Auth.css            # Auth pages styling
│   │   └── Dashboard.css       # Dashboard styling
│   ├── App.tsx                 # Routes + App setup
│   ├── main.tsx                # React entry point
│   └── index.css               # Global styles
├── public/                      # Static assets
├── dist/                        # Production build (after npm run build)
├── .env                         # Environment variables
├── package.json                # Dependencies
├── tsconfig.json               # TypeScript config
├── vite.config.ts              # Vite config
├── SETUP_GUIDE.md              # Detailed setup guide
├── E2E_TEST_CHECKLIST.md       # Testing checklist (65 tests)
├── QUICK_START.md              # This file
└── README.md                   # Original readme
```

---

## Troubleshooting

### Issue: "Cannot reach backend"
```
Error: Network Error or CORS issues

Solution:
1. Verify backend running: curl http://localhost:8080
2. Check .env VITE_API_BASE_URL is correct
3. Verify backend CORS configuration
4. Check browser console for exact error

CORS Fix in Spring Boot:
@Configuration
public class CorsConfig {
  @Bean
  public WebMvcConfigurer corsConfigurer() {
    return new WebMvcConfigurer() {
      @Override
      public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
          .allowedOrigins("http://localhost:5173")
          .allowedMethods("*")
          .allowCredentials(true);
      }
    };
  }
}
```

### Issue: "Build fails with TypeScript errors"
```
Solution:
1. Clear node_modules: rm -rf node_modules package-lock.json
2. Reinstall: npm install
3. Check TypeScript: npx tsc --noEmit
4. Rebuild: npm run build
```

### Issue: "Cannot login after registration"
```
Solution:
1. Check backend stores registered user
2. Verify token is returned from /api/auth/login
3. Check token format (should be JWT)
4. Verify token stored in localStorage:
   console.log(localStorage.getItem('authToken'))
```

### Issue: "Getting 401 after login"
```
Solution:
1. Verify Authorization header in Network tab
   Should be: Authorization: Bearer <token>
2. Check token hasn't expired on backend
3. Verify backend accepts Bearer tokens
4. Check backend validates JWT correctly
```

### Issue: "Role-based access not working"
```
Solution:
1. Verify /api/auth/register returns user.roles array
2. Check response format: { token, user: { email, fullName, roles } }
3. Verify roles are stored in localStorage
4. Check browser console for role values
```

---

## Development Tips

### Enable Detailed Logging
```typescript
// In src/api/client.ts, add logging interceptor:
apiClient.interceptors.request.use((config) => {
  console.log('Request:', config);
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    console.log('Response:', response);
    return response;
  },
  (error) => {
    console.log('Error:', error);
    return Promise.reject(error);
  }
);
```

### Check Auth State
```javascript
// In browser console:
JSON.parse(localStorage.getItem('authUser'))
localStorage.getItem('authToken')
```

### Test API Directly
```javascript
// In browser console:
const token = localStorage.getItem('authToken');
fetch('http://localhost:8080/api/buyer/dashboard', {
  headers: { Authorization: `Bearer ${token}` }
}).then(r => r.json()).then(console.log);
```

### Force Logout for Testing
```javascript
// In browser console:
localStorage.removeItem('authToken');
localStorage.removeItem('authUser');
window.location.href = '/login';
```

---

## Performance Checklist

- [ ] Check bundle size: `npm run build` → shows gzip size
- [ ] No console warnings in production build
- [ ] API calls only on component mount
- [ ] No infinite loops or memory leaks
- [ ] Responsive design on mobile (375px)
- [ ] Fast login/register (< 2 seconds)

---

## Security Checklist

- [ ] No tokens in URLs
- [ ] No plain passwords stored
- [ ] HTTPS forced in production
- [ ] No XSS vulnerabilities
- [ ] CSRF tokens if needed
- [ ] Input validation on all forms
- [ ] Secure cookie flags in production

---

## Next Steps

1. **Test Phase**
   - [ ] Run through all 65 E2E tests (E2E_TEST_CHECKLIST.md)
   - [ ] Test on multiple browsers
   - [ ] Test on mobile

2. **Customization**
   - [ ] Update styling/branding
   - [ ] Add additional pages/routes
   - [ ] Integrate with your business logic

3. **Backend Integration**
   - [ ] Implement remaining endpoints
   - [ ] Add database persistence
   - [ ] Implement JWT token generation

4. **Deployment**
   - [ ] Set up production environment
   - [ ] Configure SSL/HTTPS
   - [ ] Set up error monitoring
   - [ ] Configure CI/CD pipeline

5. **Documentation**
   - [ ] Update team docs
   - [ ] Create API documentation
   - [ ] Create deployment runbook

---

## Support Commands

```bash
# Check Node version
node -v

# Check npm version
npm -v

# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Run type checking
npm run build

# Preview production build
npm run preview

# Check code quality
npm run lint

# Clear cache (if needed)
rm -rf node_modules package-lock.json dist
npm install
```

---

## URLs Reference

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend Dev | http://localhost:5173 | Development server |
| Frontend Prod Preview | http://localhost:4173 | Production preview |
| Backend | http://localhost:8080 | API server |
| Login | http://localhost:5173/login | User login |
| Register | http://localhost:5173/register | User registration |
| Dashboard | http://localhost:5173/dashboard | User dashboard |
| Buyer | http://localhost:5173/buyer | Buyer dashboard |
| Supplier | http://localhost:5173/supplier | Supplier dashboard |

---

## Document References

- [SETUP_GUIDE.md](./SETUP_GUIDE.md) - Comprehensive setup and architecture guide
- [E2E_TEST_CHECKLIST.md](./E2E_TEST_CHECKLIST.md) - 65 E2E test cases
- [README.md](./README.md) - Original project README
- [.env](./.env) - Environment configuration

---

**Last Updated**: 2024
**Status**: Ready for Testing & Deployment
