'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { DataTable } from '@/components/ui/data-table';
import { useAuth } from '@/providers/auth-provider';
import { userService } from '@/services/user-service';
import { formatDate } from '@/utils/format';
import { User } from '@/types';
import { ColumnDef } from '@tanstack/react-table';

export default function UsersPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const { data, isLoading } = useQuery({
    queryKey: ['users', page, pageSize],
    queryFn: () => userService.getUsers({ page, size: pageSize }),
  });

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: 'email',
      header: 'Email',
    },
    {
      accessorKey: 'firstName',
      header: 'First Name',
    },
    {
      accessorKey: 'lastName',
      header: 'Last Name',
    },
    {
      accessorKey: 'role',
      header: 'Role',
      cell: ({ row }) => (
        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
          row.original.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
        }`}>
          {row.original.role}
        </span>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Joined',
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
  ];

  // Only ADMIN users can access this page
  if (user?.role !== 'ADMIN') {
    return (
      <DashboardLayout title="Users" user={user}>
        <div className="flex h-[50vh] items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-bold text-red-600">Access Denied</h2>
            <p className="mt-2 text-gray-600">You don't have permission to view this page.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Users" user={user}>
      <div className="mb-4">
        <h1 className="text-2xl font-bold">Users</h1>
      </div>

      <DataTable
        columns={columns}
        data={data?.content || []}
        searchKey="email"
        searchPlaceholder="Search by email..."
        isLoading={isLoading}
        pagination={{
          pageIndex: page,
          pageSize: pageSize,
          pageCount: data?.totalPages || 1,
          onPageChange: setPage,
          onPageSizeChange: setPageSize,
        }}
      />
    </DashboardLayout>
  );
} 