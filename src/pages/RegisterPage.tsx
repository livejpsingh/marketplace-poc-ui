import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '../utils/validation';
import type { RegisterFormData } from '../utils/validation';
import { authAPI } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { UserRole } from '../types';
import '../styles/Auth.css';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [apiError, setApiError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsSubmitting(true);
    setApiError('');

    try {
      const response = await authAPI.register(data);
      const token =
        response.accessToken ||
        response.token ||
        (response as any).access_token ||
        (response as any).jwt ||
        '';
      const rawEmail = response.user?.email || response.email || data.email;
      const rawFullName = response.user?.fullName || response.fullName || data.fullName;
      const rawRoles = response.user?.roles || response.roles || [];
      const user = {
        email: rawEmail,
        fullName: rawFullName,
        roles: Array.isArray(rawRoles) ? rawRoles.map((role) => role.replace('ROLE_', '')) : [],
      };

      if (!token) {
        throw new Error('Unexpected registration response format');
      }

      login(token, user);
      navigate('/dashboard');
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Registration failed. Please try again.';
      setApiError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Create Account</h1>
        {apiError && <div className="error-message">{apiError}</div>}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              type="text"
              placeholder="John Doe"
              {...register('fullName')}
              disabled={isSubmitting}
            />
            {errors.fullName && <span className="error-text">{errors.fullName.message}</span>}
          </div>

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

          <div className="form-group">
            <label htmlFor="role">Role</label>
            <select id="role" {...register('role')} disabled={isSubmitting}>
              <option value="">Select a role</option>
              <option value={UserRole.BUYER}>Buyer</option>
              <option value={UserRole.SUPPLIER}>Supplier</option>
            </select>
            {errors.role && <span className="error-text">{errors.role.message}</span>}
          </div>

          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <a href="/login">Sign in</a>
        </p>
      </div>
    </div>
  );
};
