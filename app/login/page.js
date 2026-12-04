'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { authService } from '@/services/auth.service';
import { setSession } from '@/utils/session';
import { useToast } from '@/hooks/useToast';

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const setField = (field) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!values.email.trim()) next.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = 'Please provide a valid email address';
    }
    if (!values.password) next.password = 'Password is required';
    else if (values.password.length < 6) next.password = 'Password must be at least 6 characters';
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const response = await authService.login(values);
      const { token, user } = response.data;
      setSession(token, user);
      toast.success('Welcome back!');
      router.replace('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-base font-bold text-white">
            FL
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Sign in to FinloTax</h1>
            <p className="mt-1 text-sm text-slate-500">Service Request Manager</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-card sm:p-8"
        >
          <Input
            id="email"
            type="email"
            label="Email Address"
            required
            value={values.email}
            onChange={setField('email')}
            error={errors.email}
            placeholder="admin@finlotax.com"
            autoComplete="email"
          />

          <Input
            id="password"
            type="password"
            label="Password"
            required
            value={values.password}
            onChange={setField('password')}
            error={errors.password}
            placeholder="••••••••"
            autoComplete="current-password"
          />

          <Button type="submit" className="w-full" loading={submitting}>
            Sign in
          </Button>

          <p className="rounded-lg bg-slate-50 px-3 py-2 text-center text-xs text-slate-500">
            Demo login: <span className="font-medium text-slate-700">admin@finlotax.com</span> /{' '}
            <span className="font-medium text-slate-700">admin123</span>
          </p>
        </form>
      </div>
    </div>
  );
}
