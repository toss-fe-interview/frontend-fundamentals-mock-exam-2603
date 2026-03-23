import '@testing-library/jest-dom/vitest';
import { server } from './src/_tosslib/server/node';
import { resetData } from './src/_tosslib/server/handlers';
import { beforeAll, afterAll, afterEach, vi } from 'vitest';

// Node 25 + MSW 0.35 호환성 문제로 네트워크 인터셉트가 작동하지 않아
// pages/http 모듈을 mock하여 API 호출을 직접 처리
vi.mock('pages/http');

// Canvas mock for lottie-web
HTMLCanvasElement.prototype.getContext = (() => {
  return {
    fillRect: () => {},
    clearRect: () => {},
    getImageData: (_x: number, _y: number, w: number, h: number) => ({
      data: new Array(w * h * 4),
    }),
    putImageData: () => {},
    createImageData: () => [],
    setTransform: () => {},
    drawImage: () => {},
    save: () => {},
    fillText: () => {},
    restore: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    closePath: () => {},
    stroke: () => {},
    translate: () => {},
    scale: () => {},
    rotate: () => {},
    arc: () => {},
    fill: () => {},
    measureText: () => ({ width: 0 }),
    transform: () => {},
    rect: () => {},
    clip: () => {},
  };
}) as any;

HTMLCanvasElement.prototype.toDataURL = () => '';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'bypass' });
});
afterEach(async () => {
  server.resetHandlers();
  resetData();
  const { __resetMockData } = await import('./src/pages/__mocks__/http');
  __resetMockData();
});
afterAll(() => {
  server.close();
});
