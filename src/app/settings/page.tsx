'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileUpload } from '@/components/ui/file-upload';
import { settingsService } from '@/services/settings-service';
import { Settings } from '@/types';
import { useAuth } from '@/providers/auth-provider';
import { Save } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<Settings>({
    defaultValues: {
      shopName: '',
      logoUrl: '',
      timezone: 'UTC',
    },
  });

  const logoUrl = watch('logoUrl');

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => settingsService.getSettings(),
    onSuccess: (data) => {
      setValue('shopName', data.shopName);
      setValue('logoUrl', data.logoUrl);
      setValue('timezone', data.timezone);
    },
  });

  const mutation = useMutation({
    mutationFn: (data: Settings) => settingsService.updateSettings(data),
    onSuccess: () => {
      toast.success('Settings updated successfully');
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
    onError: (error) => {
      console.error('Error updating settings:', error);
    },
  });

  const onSubmit = (data: Settings) => {
    mutation.mutate(data);
  };

  // Only ADMIN users can access this page
  if (user?.role !== 'ADMIN') {
    return (
      <DashboardLayout title="Settings" user={user}>
        <div className="flex h-[50vh] items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-bold text-red-600">Access Denied</h2>
            <p className="mt-2 text-gray-600">You don&apos;t have permission to view this page.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const timezones = [
    { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
    { value: 'America/New_York', label: 'Eastern Time (US & Canada)' },
    { value: 'America/Chicago', label: 'Central Time (US & Canada)' },
    { value: 'America/Denver', label: 'Mountain Time (US & Canada)' },
    { value: 'America/Los_Angeles', label: 'Pacific Time (US & Canada)' },
    { value: 'Europe/London', label: 'London' },
    { value: 'Europe/Paris', label: 'Paris' },
    { value: 'Asia/Tokyo', label: 'Tokyo' },
    { value: 'Asia/Shanghai', label: 'Shanghai' },
    { value: 'Australia/Sydney', label: 'Sydney' },
  ];

  return (
    <DashboardLayout title="Settings" user={user}>
      <div className="mb-4">
        <h1 className="text-2xl font-bold">Store Settings</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>General Settings</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">Loading...</div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <Input
                  label="Shop Name"
                  placeholder="Your shop name"
                  error={errors.shopName?.message}
                  fullWidth
                  {...register('shopName', {
                    required: 'Shop name is required',
                  })}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Shop Logo</label>
                <FileUpload
                  value={logoUrl}
                  onChange={(url) => setValue('logoUrl', url)}
                  accept="image/*"
                />
              </div>

              <div>
                <label htmlFor="timezone" className="mb-2 block text-sm font-medium">Timezone</label>
                <select
                  id="timezone"
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800"
                  {...register('timezone', {
                    required: 'Timezone is required',
                  })}
                >
                  {timezones.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
                {errors.timezone && (
                  <p className="mt-1 text-sm text-red-600">{errors.timezone.message}</p>
                )}
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  isLoading={isSubmitting || mutation.isPending}
                  leftIcon={<Save className="h-4 w-4" />}
                >
                  Save Settings
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
} 