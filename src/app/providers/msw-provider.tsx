'use client';

import { ReactNode, useEffect, useState } from 'react';

export function MswProvider({ children }: { children: ReactNode }) {
  const [isMswReady, setIsMswReady] = useState(false);

  useEffect(() => {
    async function initMsw() {
      if (typeof window === 'undefined') return;
      if (process.env.NODE_ENV !== 'development') {
        setIsMswReady(true);
        return;
      }

      try {
        // Đảm bảo service worker đã được đăng ký trước
        if ('serviceWorker' in navigator) {
          // Khởi tạo worker từ module riêng biệt để tránh lỗi SSR
          const { worker } = await import('./msw-browser');
          
          if (worker) {
            await worker.start({
              onUnhandledRequest: 'bypass',
              serviceWorker: {
                url: '/mockServiceWorker.js',
                options: {
                  scope: '/',
                },
              },
            });
            console.log('[MSW] Khởi tạo thành công');
          }
        }
      } catch (error) {
        console.error('[MSW] Khởi tạo thất bại:', error);
      } finally {
        setIsMswReady(true);
      }
    }

    initMsw();
  }, []);

  // Không hiển thị gì cho đến khi MSW sẵn sàng
  if (!isMswReady) {
    return null;
  }

  return <>{children}</>;
} 