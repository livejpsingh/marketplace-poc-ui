import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../utils/validation';
import type { LoginFormData } from '../utils/validation';
import { authAPI } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import '../styles/Auth.css';

interface LocationState {
  from?: {
    pathname: string;
  };
}

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [apiError, setApiError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    setApiError('');

    try {
      const response = await authAPI.login(data);
      const token =
        response.accessToken ||
        response.token ||
        (response as any).access_token ||
        (response as any).jwt ||
        '';
      const rawEmail = response.user?.email || response.email || data.email;
      const rawFullName = response.user?.fullName || response.fullName || rawEmail.split('@')[0];
      const rawRoles = response.user?.roles || response.roles || [];
      const user = {
        email: rawEmail,
        fullName: rawFullName,
        roles: Array.isArray(rawRoles) ? rawRoles.map((role) => role.replace('ROLE_', '')) : [],
      };

      if (!token) {
        throw new Error('Unexpected login response format');
      }

      login(token, user);

      const state = location.state as LocationState;
      const from = state?.from?.pathname || '/dashboard';
      navigate(from);
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Invalid credentials. Please try again.';
      setApiError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Sign In</h1>
        {apiError && <div className="error-message">{apiError}</div>}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              {...register('email')}
              disabled={isSubmitting}
            />
            {errors.email && <span className="error-text">{errors.email.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••"
              {...register('password')}
              disabled={isSubmitting}
            />
            {errors.password && <span className="error-text">{errors.password.message}</span>}
          </div>

          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account? <a href="/register">Create one</a>
        </p>
      </div>
    </div>
  );
};
