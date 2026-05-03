# Marketplace POC - Frontend Setup Guide

## Project Overview
This is a React + TypeScript frontend for a marketplace authentication system integrated with a Spring Boot backend. The frontend implements a complete auth flow with role-based access control for BUYER and SUPPLIER users.

## Architecture

### Folder Structure
```
src/
├── api/              # API client and HTTP configuration
├── auth/             # Authentication context and state management
├── pages/            # Page components (Login, Register, Dashboard, etc.)
├── routes/           # Route protection components
├── types/            # TypeScript type definitions
├── utils/            # Utility functions (validation, helpers)
├── styles/           # CSS stylesheets
├── components/       # Reusable components (if needed)
├── App.tsx           # Main app with routing
├── main.tsx          # React entry point
└── index.css         # Global styles
```

## Key Features

### 1. **Authentication System**
- Register with fullName, email, password, and role (BUYER/SUPPLIER)
- Login with email and password
- JWT token-based authentication
- Automatic token refresh and 401 handling
- Persistent login (localStorage)

### 2. **Route Protection**
- `ProtectedRoute`: Requires authentication (redirects to /login if not authenticated)
- `RoleRoute`: Requires specific role (redirects to /unauthorized if role missing)
- Combines both for role-specific protected routes

### 3. **Validation**
- Email format validation
- Password minimum length (6 characters)
- Full name minimum length (2 characters)
- Client-side validation with Zod
- Integration with react-hook-form for form state

### 4. **API Integration**
- Axios client with automatic Bearer token injection
- Request/Response interceptors
- 401 response handling (auto-logout + redirect)
- Typed API responses

### 5. **State Management**
- AuthContext for global auth state
- Stores: token, user info, roles
- Persists to localStorage
- Auto-restore on app reload

## Environment Setup

### 1. Install Dependencies
```bash
npm install
```

Dependencies installed:
- `react-router-dom`: Client-side routing
- `axios`: HTTP client
- `zod`: Schema validation
- `react-hook-form`: Form state management
- `@hookform/resolvers`: Zod integration with react-hook-form

### 2. Configure Environment
Update `.env` file:
```
VITE_API_BASE_URL=http://localhost:8080
VITE_APP_NAME=Marketplace POC
```

Change `VITE_API_BASE_URL` to match your backend URL.

### 3. Run Development Server
```bash
npm run dev
```
Frontend runs on: `http://localhost:5173`

### 4. Build for Production
```bash
npm run build
```

## API Endpoints

The frontend expects the following endpoints from the backend:

### Authentication
- **POST** `/api/auth/register`
  - Request: `{ fullName, email, password, role }`
  - Response: `{ token, user: { email, fullName, roles } }`

- **POST** `/api/auth/login`
  - Request: `{ email, password }`
  - Response: `{ token, user: { email, fullName, roles } }`

- **POST** `/api/auth/logout`
  - No request body
  - Clears server-side session (optional)

### Buyer Routes
- **GET** `/api/buyer/dashboard`
  - Requires: BUYER role
  - Response: Any data structure (displayed as JSON)

### Supplier Routes
- **GET** `/api/supplier/dashboard`
  - Requires: SUPPLIER role
  - Response: Any data structure (displayed as JSON)

## Page Routes

### Public Routes
- `/login` - Login page
- `/register` - Registration page
- `/` - Redirects to /login

### Protected Routes (Require Authentication)
- `/dashboard` - Main dashboard (any authenticated user)
- `/buyer` - Buyer dashboard (requires BUYER role)
- `/supplier` - Supplier dashboard (requires SUPPLIER role)
- `/unauthorized` - Access denied page

## Component Details

### Pages

#### LoginPage
- Email and password inputs
- Form validation
- Error messages from backend
- Loading state during submission
- Redirect to /dashboard on success
- Link to register page

#### RegisterPage
- Full name, email, password, role inputs
- Role selector (BUYER/SUPPLIER dropdown)
- Form validation
- Backend error handling
- Redirect to /dashboard on success
- Link to login page

#### DashboardPage
- Welcome message with user name
- Display email and roles
- Quick links to BUYER/SUPPLIER dashboards (role-dependent)
- Logout button

#### BuyerPage
- Fetches `/api/buyer/dashboard`
- Displays loading state
- Shows returned data as JSON
- Error handling
- Back and Logout buttons

#### SupplierPage
- Fetches `/api/supplier/dashboard`
- Displays loading state
- Shows returned data as JSON
- Error handling
- Back and Logout buttons

#### UnauthorizedPage
- 403 error message
- Shows required role (if available)
- Back to Dashboard button
- Logout button

### Routes Protection

#### ProtectedRoute
```tsx
<ProtectedRoute>
  <YourComponent />
</ProtectedRoute>
```
- Checks authentication status
- Redirects to /login if not authenticated
- Shows loading spinner while checking
- Preserves original location for post-login redirect

#### RoleRoute
```tsx
<RoleRoute requiredRole="BUYER">
  <YourComponent />
</RoleRoute>
```
- Checks if user has required role
- Redirects to /unauthorized if role missing
- Must be inside ProtectedRoute

## Authentication Flow

### Registration Flow
1. User fills registration form (fullName, email, password, role)
2. Client validates form data
3. Submit to `/api/auth/register`
4. Backend validates and creates user account
5. Backend returns JWT token + user info
6. Frontend stores token + user in context + localStorage
7. Redirects to /dashboard

### Login Flow
1. User enters email and password
2. Client validates form data
3. Submit to `/api/auth/login`
4. Backend validates credentials
5. Backend returns JWT token + user info
6. Frontend stores token + user in context + localStorage
7. Redirects to /dashboard

### Protected Request Flow
1. User navigates to protected route
2. ProtectedRoute checks authentication
3. If authenticated, RoleRoute checks role
4. If role matches, page loads and fetches data
5. API client automatically adds `Authorization: Bearer <token>` header
6. If 401 response, auto-logout and redirect to /login

### Logout Flow
1. User clicks logout button
2. Frontend clears token and user from context and localStorage
3. Redirects to /login
4. Optional: POST to `/api/auth/logout` for server-side cleanup

## Error Handling

### Client-Side Validation
- Email format and required
- Password min 6 characters
- Full name min 2 characters
- Role selection required
- Display inline error messages

### Server-Side Errors
- Display error messages from backend
- Common: "Invalid credentials", "Duplicate email", etc.
- Disable submit button during submission
- Show loading state

### Network Errors
- Axios automatically handles network timeouts
- 401 responses trigger auto-logout
- Other errors show generic error message

### Authentication Errors
- Token expiry: Auto-logout and redirect
- Invalid token: Auto-logout and redirect
- Missing Authorization header: Handled by interceptor

## Customization

### Add New Protected Route
```tsx
<Route
  path="/new-page"
  element={
    <ProtectedRoute>
      <NewPage />
    </ProtectedRoute>
  }
/>
```

### Add New Role-Specific Route
```tsx
<Route
  path="/role-page"
  element={
    <ProtectedRoute>
      <RoleRoute requiredRole="BUYER">
        <RolePage />
      </RoleRoute>
    </ProtectedRoute>
  }
/>
```

### Add API Endpoints
In `src/api/client.ts`:
```tsx
export const newAPI = {
  getResource: () => apiClient.get('/api/resource').then(res => res.data),
  createResource: (data) => apiClient.post('/api/resource', data).then(res => res.data),
};
```

### Customize Styling
- Auth pages: `src/styles/Auth.css`
- Dashboard pages: `src/styles/Dashboard.css`
- Global styles: `src/index.css`

## Troubleshooting

### "Cannot find module" errors
- Run `npm install` to ensure all dependencies installed
- Check import paths are correct

### Build errors
- Run `npm run build` to check for TypeScript errors
- Fix any type errors in console

### CORS errors
- Ensure backend CORS is configured correctly
- Allow frontend origin in backend

### Login redirect loop
- Check JWT token is being stored correctly
- Check `localStorage.getItem('authToken')`
- Check backend returns valid token

### 401 on protected routes
- Ensure token is being sent in requests
- Check `Authorization` header in Network tab
- Verify token hasn't expired on backend

## Browser DevTools Debugging

### Check Authentication State
Open Console and run:
```javascript
console.log(localStorage.getItem('authToken'));
console.log(localStorage.getItem('authUser'));
```

### Check API Requests
Open Network tab and check:
- Authorization header: `Authorization: Bearer <token>`
- Response status (200, 401, 403, etc.)
- Response body for error messages

### Check Local Storage
DevTools → Application → Local Storage → localhost:5173
- `authToken`: JWT token
- `authUser`: User object JSON

## Performance Considerations

- Auth context updates trigger re-renders
- Use React.memo for expensive components if needed
- API calls in useEffect only on mount
- Token stored in localStorage for persistence

## Security Notes

- Never store sensitive data except token
- Token stored in localStorage (vulnerable to XSS)
- Consider using HttpOnly cookies for production
- Validate all user input
- Use HTTPS in production
- Implement token refresh for long-lived tokens

## Next Steps

1. Connect to your Spring Boot backend
2. Test all authentication flows
3. Test role-based access control
4. Customize styling for your brand
5. Add additional pages/features as needed
6. Implement 2FA/MFA if required
7. Add more detailed error handling
8. Set up production deployment
