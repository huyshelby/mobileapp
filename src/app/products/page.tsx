'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/dialog';
import { useAuth } from '@/providers/auth-provider';
import { productService } from '@/services/product-service';
import { formatCurrency } from '@/utils/format';
import { Product } from '@/types';
import { ColumnDef } from '@tanstack/react-table';
import { Edit, Eye, Plus, Trash } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function ProductsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['products', page, pageSize],
    queryFn: () => productService.getProducts({ page, size: pageSize }),
  });

  const handlePublishToggle = async (id: number, published: boolean) => {
    try {
      await productService.publishProduct(id, !published);
      toast.success(`Product ${!published ? 'published' : 'unpublished'} successfully`);
      refetch();
    } catch (error) {
      console.error('Error toggling publish status:', error);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    
    try {
      setIsDeleting(true);
      await productService.deleteProduct(deleteId);
      toast.success('Product deleted successfully');
      refetch();
    } catch (error) {
      console.error('Error deleting product:', error);
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
      setDeleteId(null);
    }
  };

  const openDeleteDialog = (id: number) => {
    setDeleteId(id);
    setIsDeleteDialogOpen(true);
  };

  const columns: ColumnDef<Product>[] = [
    {
      accessorKey: 'name',
      header: 'Name',
    },
    {
      accessorKey: 'price',
      header: 'Price',
      cell: ({ row }) => formatCurrency(row.original.price),
    },
    {
      accessorKey: 'stock',
      header: 'Stock',
    },
    {
      accessorKey: 'published',
      header: 'Status',
      cell: ({ row }) => (
        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${row.original.published ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
          {row.original.published ? 'Published' : 'Draft'}
        </span>
      ),
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const product = row.original;
        const storeUrl = process.env.NEXT_PUBLIC_STORE_URL || 'http://localhost:3000';
        
        return (
          <div className="flex space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handlePublishToggle(product.id, product.published)}
            >
              {product.published ? 'Unpublish' : 'Publish'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.open(`${storeUrl}/product/${product.slug}`, '_blank')}
              leftIcon={<Eye className="h-4 w-4" />}
            >
              Preview
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push(`/products/${product.id}`)}
              leftIcon={<Edit className="h-4 w-4" />}
            >
              Edit
            </Button>
            {user?.role === 'ADMIN' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => openDeleteDialog(product.id)}
                leftIcon={<Trash className="h-4 w-4" />}
              >
                Delete
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <DashboardLayout title="Products" user={user}>
      <div className="mb-4 flex justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button
          onClick={() => router.push('/products/new')}
          leftIcon={<Plus className="h-4 w-4" />}
        >
          Add Product
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data?.content || []}
        searchKey="name"
        searchPlaceholder="Search products..."
        isLoading={isLoading}
        pagination={{
          pageIndex: page,
          pageSize: pageSize,
          pageCount: data?.totalPages || 1,
          onPageChange: setPage,
          onPageSizeChange: setPageSize,
        }}
      />

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Product"
        description="Are you sure you want to delete this product? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </DashboardLayout>
  );
} 