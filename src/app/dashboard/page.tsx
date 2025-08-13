'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { statsService } from '@/services/stats-service';
import { useAuth } from '@/providers/auth-provider';
import { formatCurrency } from '@/utils/format';
import { DollarSign, Package, ShoppingBag } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => statsService.getOverview(),
  });

  const statCards = [
    {
      title: 'Revenue Today',
      value: stats ? formatCurrency(stats.revenueToday) : '-',
      icon: <DollarSign className="h-8 w-8 text-blue-600" />,
      description: 'Total revenue for today',
    },
    {
      title: 'Orders Today',
      value: stats ? stats.ordersToday.toString() : '-',
      icon: <ShoppingBag className="h-8 w-8 text-green-600" />,
      description: 'Total orders for today',
    },
    {
      title: 'Low Stock Products',
      value: stats ? stats.lowStockCount.toString() : '-',
      icon: <Package className="h-8 w-8 text-red-600" />,
      description: 'Products with low inventory',
    },
  ];

  return (
    <DashboardLayout title="Dashboard" user={user}>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              {stat.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{isLoading ? 'Loading...' : stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
} 