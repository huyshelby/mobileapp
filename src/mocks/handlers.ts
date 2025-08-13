import { http, HttpResponse, delay } from 'msw';
import { faker } from '@faker-js/faker';
import {
  AuthResponse,
  LoginRequest,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductCreateRequest,
  ProductUpdateRequest,
  PublishRequest,
  RefreshTokenResponse,
  Settings,
  StatsOverview,
  User,
} from '@/types';

// Mock data
const users: User[] = [
  {
    id: 1,
    email: 'admin@example.com',
    firstName: 'Admin',
    lastName: 'User',
    role: 'ADMIN',
    avatar: 'https://i.pravatar.cc/150?u=admin',
    createdAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 2,
    email: 'staff@example.com',
    firstName: 'Staff',
    lastName: 'User',
    role: 'STAFF',
    avatar: 'https://i.pravatar.cc/150?u=staff',
    createdAt: '2023-01-02T00:00:00Z',
  },
];

// Generate mock products
const products: Product[] = Array.from({ length: 20 }).map((_, index) => {
  const name = faker.commerce.productName();
  return {
    id: index + 1,
    name,
    slug: faker.helpers.slugify(name).toLowerCase(),
    description: faker.commerce.productDescription(),
    price: parseFloat(faker.commerce.price()),
    stock: faker.number.int({ min: 0, max: 100 }),
    imageUrl: `https://picsum.photos/seed/product${index + 1}/400/400`,
    published: faker.datatype.boolean(),
    categoryId: faker.number.int({ min: 1, max: 5 }),
    createdAt: faker.date.past().toISOString(),
    updatedAt: faker.date.recent().toISOString(),
  };
});

// Generate mock orders
const orders: Order[] = Array.from({ length: 15 }).map((_, index) => {
  const status = faker.helpers.arrayElement([
    'PENDING',
    'PAID',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
  ] as OrderStatus[]);
  
  const items: OrderItem[] = Array.from({ length: faker.number.int({ min: 1, max: 5 }) }).map((_, itemIndex) => {
    const product = faker.helpers.arrayElement(products);
    const quantity = faker.number.int({ min: 1, max: 3 });
    return {
      id: itemIndex + 1,
      productId: product.id,
      productName: product.name,
      quantity,
      price: product.price,
      imageUrl: product.imageUrl,
    };
  });
  
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  return {
    id: index + 1,
    userId: faker.number.int({ min: 1, max: 10 }),
    status: status,
    total,
    items,
    createdAt: faker.date.recent().toISOString(),
    updatedAt: faker.date.recent().toISOString(),
    shippingAddress: faker.location.streetAddress({ useFullAddress: true }),
    paymentMethod: faker.helpers.arrayElement(['Credit Card', 'PayPal', 'Bank Transfer']),
  };
});

// Mock settings
const settings: Settings = {
  shopName: 'My E-commerce Store',
  logoUrl: 'https://picsum.photos/seed/logo/200/200',
  timezone: 'UTC',
};

// API handlers
export const handlers = [
  // Auth
  http.post('/api/auth/login', async ({ request }) => {
    await delay();
    const body = await request.json() as LoginRequest;
    
    const user = users.find((u) => u.email === body.email);
    if (!user || body.password !== 'password') {
      return new HttpResponse(null, {
        status: 401,
        statusText: 'Unauthorized',
      });
    }
    
    return HttpResponse.json<AuthResponse>({
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      user,
    });
  }),
  
  http.post('/api/auth/refresh', async () => {
    await delay();
    return HttpResponse.json<RefreshTokenResponse>({
      accessToken: 'new-mock-access-token',
    });
  }),
  
  http.post('/api/auth/logout', async () => {
    await delay();
    return new HttpResponse(null, { status: 200 });
  }),
  
  http.get('/api/admin/me', async ({ request }) => {
    await delay();
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.includes('Bearer ')) {
      return new HttpResponse(null, { status: 401 });
    }
    
    // For mock, just return the admin user
    return HttpResponse.json(users[0]);
  }),
  
  // Dashboard stats
  http.get('/api/admin/stats/overview', async () => {
    await delay();
    const today = new Date().toISOString().split('T')[0];
    const todayOrders = orders.filter((o) => o.createdAt.startsWith(today));
    
    const stats: StatsOverview = {
      revenueToday: todayOrders.reduce((sum, order) => sum + order.total, 0) || 1250.75,
      ordersToday: todayOrders.length || 8,
      lowStockCount: products.filter((p) => p.stock < 10).length,
    };
    
    return HttpResponse.json(stats);
  }),
  
  // Products
  http.get('/api/admin/products', async ({ request }) => {
    await delay();
    const url = new URL(request.url);
    const query = url.searchParams.get('query') || '';
    const page = parseInt(url.searchParams.get('page') || '0');
    const size = parseInt(url.searchParams.get('size') || '10');
    
    let filteredProducts = [...products];
    if (query) {
      filteredProducts = filteredProducts.filter((p) => 
        p.name.toLowerCase().includes(query.toLowerCase()) || 
        p.description.toLowerCase().includes(query.toLowerCase())
      );
    }
    
    const start = page * size;
    const end = start + size;
    const paginatedProducts = filteredProducts.slice(start, end);
    
    return HttpResponse.json({
      content: paginatedProducts,
      totalElements: filteredProducts.length,
      totalPages: Math.ceil(filteredProducts.length / size),
      size,
      number: page,
      first: page === 0,
      last: end >= filteredProducts.length,
    });
  }),
  
  http.get('/api/admin/products/:id', async ({ params }) => {
    await delay();
    const id = parseInt(params.id as string);
    const product = products.find((p) => p.id === id);
    
    if (!product) {
      return new HttpResponse(null, { status: 404 });
    }
    
    return HttpResponse.json(product);
  }),
  
  http.post('/api/admin/products', async ({ request }) => {
    await delay();
    const body = await request.json() as ProductCreateRequest;
    
    const newProduct: Product = {
      id: products.length + 1,
      ...body,
      published: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    products.push(newProduct);
    return HttpResponse.json(newProduct, { status: 201 });
  }),
  
  http.put('/api/admin/products/:id', async ({ request, params }) => {
    await delay();
    const id = parseInt(params.id as string);
    const body = await request.json() as ProductUpdateRequest;
    
    const productIndex = products.findIndex((p) => p.id === id);
    if (productIndex === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    
    const updatedProduct = {
      ...products[productIndex],
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    products[productIndex] = updatedProduct;
    return HttpResponse.json(updatedProduct);
  }),
  
  http.delete('/api/admin/products/:id', async ({ params }) => {
    await delay();
    const id = parseInt(params.id as string);
    const productIndex = products.findIndex((p) => p.id === id);
    
    if (productIndex === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    
    products.splice(productIndex, 1);
    return new HttpResponse(null, { status: 204 });
  }),
  
  http.post('/api/admin/products/:id/publish', async ({ request, params }) => {
    await delay();
    const id = parseInt(params.id as string);
    const body = await request.json() as PublishRequest;
    
    const productIndex = products.findIndex((p) => p.id === id);
    if (productIndex === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    
    products[productIndex].published = body.published;
    return HttpResponse.json(products[productIndex]);
  }),
  
  // Orders
  http.get('/api/admin/orders', async ({ request }) => {
    await delay();
    const url = new URL(request.url);
    const status = url.searchParams.get('status') as OrderStatus | null;
    const page = parseInt(url.searchParams.get('page') || '0');
    const size = parseInt(url.searchParams.get('size') || '10');
    
    let filteredOrders = [...orders];
    if (status) {
      filteredOrders = filteredOrders.filter((o) => o.status === status);
    }
    
    const start = page * size;
    const end = start + size;
    const paginatedOrders = filteredOrders.slice(start, end);
    
    return HttpResponse.json({
      content: paginatedOrders,
      totalElements: filteredOrders.length,
      totalPages: Math.ceil(filteredOrders.length / size),
      size,
      number: page,
      first: page === 0,
      last: end >= filteredOrders.length,
    });
  }),
  
  http.get('/api/admin/orders/:id', async ({ params }) => {
    await delay();
    const id = parseInt(params.id as string);
    const order = orders.find((o) => o.id === id);
    
    if (!order) {
      return new HttpResponse(null, { status: 404 });
    }
    
    return HttpResponse.json(order);
  }),
  
  http.post('/api/admin/orders/:id/transition', async ({ request, params }) => {
    await delay();
    const id = parseInt(params.id as string);
    const body = await request.json() as { toStatus: OrderStatus };
    
    const orderIndex = orders.findIndex((o) => o.id === id);
    if (orderIndex === -1) {
      return new HttpResponse(null, { status: 404 });
    }
    
    orders[orderIndex].status = body.toStatus;
    orders[orderIndex].updatedAt = new Date().toISOString();
    
    return HttpResponse.json(orders[orderIndex]);
  }),
  
  // Users
  http.get('/api/admin/users', async ({ request }) => {
    await delay();
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '0');
    const size = parseInt(url.searchParams.get('size') || '10');
    
    const start = page * size;
    const end = start + size;
    const paginatedUsers = users.slice(start, end);
    
    return HttpResponse.json({
      content: paginatedUsers,
      totalElements: users.length,
      totalPages: Math.ceil(users.length / size),
      size,
      number: page,
      first: page === 0,
      last: end >= users.length,
    });
  }),
  
  // Settings
  http.get('/api/admin/settings', async () => {
    await delay();
    return HttpResponse.json(settings);
  }),
  
  http.put('/api/admin/settings', async ({ request }) => {
    await delay();
    const body = await request.json() as Partial<Settings>;
    
    Object.assign(settings, body);
    
    return HttpResponse.json(settings);
  }),
  
  // File upload
  http.post('/api/admin/uploads', async () => {
    await delay(1000);
    // Mock file upload - return a random image URL
    const imageId = Math.floor(Math.random() * 1000);
    return HttpResponse.json({
      url: `https://picsum.photos/seed/${imageId}/400/400`,
    });
  }),
]; 