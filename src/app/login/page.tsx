'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authService } from '@/services/auth-service';
import { LoginRequest } from '@/types';
import { useAuth } from '@/providers/auth-provider';

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginRequest>({
    defaultValues: {
      email: 'admin@example.com',
      password: 'password',
    },
  });
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const from = searchParams.get('from') || '/dashboard';

  const onSubmit = async (data: LoginRequest) => {
    try {
      const response = await authService.login(data);
      setUser(response.user);
      toast.success('Login successful');
      router.push(from);
    } catch (error) {
      console.error('Login error:', error);
      // Error handling is done in the API client
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-50 p-4 dark:bg-gray-900">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold">Admin Login</CardTitle>
          <CardDescription>
            Enter your credentials to access the admin dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Input
                label="Email"
                type="email"
                placeholder="your.email@example.com"
                error={errors.email?.message}
                fullWidth
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address',
                  },
                })}
              />
            </div>
            <div className="space-y-2">
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                error={errors.password?.message}
                fullWidth
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters',
                  },
                })}
              />
            </div>
            <Button
              type="submit"
              fullWidth
              isLoading={isSubmitting}
            >
              Sign In
            </Button>
            <p className="text-center text-sm text-gray-500">
              Demo credentials are pre-filled. Just click Sign In.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
} 