// File này chỉ được import từ client components
import { setupWorker } from 'msw/browser';
import { handlers } from '../../mocks/handlers';

// Chỉ khởi tạo worker nếu đang ở môi trường browser
let worker: ReturnType<typeof setupWorker> | undefined = undefined;

if (typeof window !== 'undefined') {
  worker = setupWorker(...handlers);
}

export { worker }; 