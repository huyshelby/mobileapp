'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { orderService } from '@/services/order-service';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/format';
import { Order, OrderStatus } from '@/types';
import { useAuth } from '@/providers/auth-provider';
import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';

const ORDER_STATUS_FLOW: OrderStatus[] = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED'];

export default function OrderDetailPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const id = params.id as string;

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => orderService.getOrder(Number(id)),
  });

  const statusMutation = useMutation({
    mutationFn: (status: OrderStatus) => {
      return orderService.updateOrderStatus(Number(id), status);
    },
    onSuccess: () => {
      toast.success('Order status updated successfully');
      queryClient.invalidateQueries({ queryKey: ['order', id] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (error) => {
      console.error('Error updating order status:', error);
    },
  });

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    const currentIndex = ORDER_STATUS_FLOW.indexOf(currentStatus);
    if (currentIndex < 0 || currentIndex === ORDER_STATUS_FLOW.length - 1) {
      return null;
    }
    return ORDER_STATUS_FLOW[currentIndex + 1];
  };

  const handleStatusUpdate = () => {
    if (!order) return;
    
    const nextStatus = getNextStatus(order.status);
    if (!nextStatus) return;
    
    statusMutation.mutate(nextStatus);
  };

  return (
    <DashboardLayout title="Order Details" user={user}>
      <div className="mb-4">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Back to Orders
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">Loading...</div>
      ) : order ? (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Order #{order.id}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Placed on {formatDateTime(order.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
                {getNextStatus(order.status) && (
                  <Button
                    onClick={handleStatusUpdate}
                    size="sm"
                    isLoading={statusMutation.isPending}
                    disabled={statusMutation.isPending}
                  >
                    Mark as {getNextStatus(order.status)}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="mb-2 font-semibold">Shipping Address</h3>
                  <p className="text-sm">{order.shippingAddress || 'N/A'}</p>
                </div>
                <div>
                  <h3 className="mb-2 font-semibold">Payment Method</h3>
                  <p className="text-sm">{order.paymentMethod || 'N/A'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 border-b pb-4 last:border-0 last:pb-0">
                    <div className="relative h-16 w-16 overflow-hidden rounded-md bg-gray-100">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.productName}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-gray-400">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{item.productName}</h4>
                      <p className="text-sm text-muted-foreground">
                        {item.quantity} x {formatCurrency(item.price)}
                      </p>
                    </div>
                    <div className="text-right font-medium">
                      {formatCurrency(item.quantity * item.price)}
                    </div>
                  </div>
                ))}

                <div className="border-t pt-4">
                  <div className="flex justify-between">
                    <span className="font-semibold">Total</span>
                    <span className="font-semibold">{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="flex justify-center py-8">Order not found</div>
      )}
    </DashboardLayout>
  );
}

function getStatusColor(status: OrderStatus): string {
  switch (status) {
    case 'PENDING':
      return 'bg-yellow-100 text-yellow-800';
    case 'PAID':
      return 'bg-blue-100 text-blue-800';
    case 'SHIPPED':
      return 'bg-purple-100 text-purple-800';
    case 'DELIVERED':
      return 'bg-green-100 text-green-800';
    case 'CANCELLED':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
} 