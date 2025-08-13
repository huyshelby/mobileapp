'use client';

import React, { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileUpload } from '@/components/ui/file-upload';
import { productService } from '@/services/product-service';
import { ProductUpdateRequest, Product } from '@/types';
import { useAuth } from '@/providers/auth-provider';
import { ArrowLeft, Save } from 'lucide-react';

export default function ProductEditPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const id = params.id as string;
  const isNew = id === 'new';

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<ProductUpdateRequest>({
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      price: 0,
      stock: 0,
      imageUrl: '',
      categoryId: 1, // Default category
    },
  });

  const imageUrl = watch('imageUrl');

  // Fetch product if editing
  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productService.getProduct(Number(id)),
    enabled: !isNew,
  });

  // Update form values when product data is loaded
  useEffect(() => {
    if (product && !isNew) {
      setValue('name', product.name);
      setValue('slug', product.slug);
      setValue('description', product.description);
      setValue('price', product.price);
      setValue('stock', product.stock);
      setValue('imageUrl', product.imageUrl);
      setValue('categoryId', product.categoryId);
    }
  }, [product, isNew, setValue]);

  // Create or update product mutation
  const mutation = useMutation({
    mutationFn: (data: ProductUpdateRequest) => {
      return isNew
        ? productService.createProduct(data)
        : productService.updateProduct(Number(id), data);
    },
    onSuccess: () => {
      toast.success(`Product ${isNew ? 'created' : 'updated'} successfully`);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      if (isNew) {
        router.push('/products');
      }
    },
    onError: (error) => {
      console.error('Error saving product:', error);
    },
  });

  const onSubmit = (data: ProductUpdateRequest) => {
    mutation.mutate(data);
  };

  const handleSlugify = () => {
    const name = watch('name');
    if (name) {
      const slug = name
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-');
      setValue('slug', slug);
    }
  };

  return (
    <DashboardLayout title={isNew ? 'New Product' : 'Edit Product'} user={user}>
      <div className="mb-4">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Back
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isNew ? 'Create New Product' : 'Edit Product'}</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">Loading...</div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <Input
                    label="Product Name"
                    placeholder="Product name"
                    error={errors.name?.message}
                    fullWidth
                    {...register('name', {
                      required: 'Product name is required',
                    })}
                  />
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <Input
                      label="Slug"
                      placeholder="product-slug"
                      error={errors.slug?.message}
                      fullWidth
                      {...register('slug', {
                        required: 'Slug is required',
                        pattern: {
                          value: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
                          message: 'Invalid slug format',
                        },
                      })}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSlugify}
                    className="mb-[22px]"
                  >
                    Generate
                  </Button>
                </div>
              </div>

              <div>
                <Input
                  label="Description"
                  placeholder="Product description"
                  error={errors.description?.message}
                  fullWidth
                  {...register('description', {
                    required: 'Description is required',
                  })}
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <Input
                    label="Price"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    error={errors.price?.message}
                    fullWidth
                    {...register('price', {
                      required: 'Price is required',
                      min: {
                        value: 0,
                        message: 'Price must be positive',
                      },
                      valueAsNumber: true,
                    })}
                  />
                </div>
                <div>
                  <Input
                    label="Stock"
                    type="number"
                    placeholder="0"
                    error={errors.stock?.message}
                    fullWidth
                    {...register('stock', {
                      required: 'Stock is required',
                      min: {
                        value: 0,
                        message: 'Stock must be positive',
                      },
                      valueAsNumber: true,
                    })}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Product Image</label>
                <FileUpload
                  value={imageUrl}
                  onChange={(url) => setValue('imageUrl', url)}
                  accept="image/*"
                />
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  isLoading={isSubmitting || mutation.isPending}
                  leftIcon={<Save className="h-4 w-4" />}
                >
                  {isNew ? 'Create Product' : 'Update Product'}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
} 