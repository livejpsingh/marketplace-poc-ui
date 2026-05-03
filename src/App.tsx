import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import {
  RegisterPage,
  LoginPage,
  DashboardPage,
  BuyerPage,
  SupplierPage,
  UnauthorizedPage,
  ProductManagement,
  CategoriesPage,
} from './pages'
import { ProtectedRoute, RoleRoute } from './routes/ProtectedRoute'
import { UserRole } from './types'
import './App.css'

function App() {

  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/categories"
            element={
              <ProtectedRoute>
                <CategoriesPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole={UserRole.SUPPLIER}>
                  <ProductManagement />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/products/add"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole={UserRole.SUPPLIER}>
                  <ProductManagement />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          {/* Role-based Routes */}
          <Route
            path="/buyer"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole={UserRole.BUYER}>
                  <BuyerPage />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/supplier"
            element={
              <ProtectedRoute>
                <RoleRoute requiredRole={UserRole.SUPPLIER}>
                  <SupplierPage />
                </RoleRoute>
              </ProtectedRoute>
            }
          />

          {/* Unauthorized Page */}
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Redirect root to login or dashboard */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Catch-all - redirect to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  )
}

export default App
