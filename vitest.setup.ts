import '@testing-library/jest-dom/vitest';
import { createElement } from 'react';
import { MemoryRouter as OriginalMemoryRouter } from 'react-router-dom';
import { server } from './src/_tosslib/server/node';
import { resetData } from './src/_tosslib/server/handlers';
import { beforeAll, afterAll, afterEach, vi } from 'vitest';

// nuqs가 window.location.search에서 초기값을 읽으므로,
// MemoryRouter의 initialEntries를 window.location에도 동기화
vi.mock('react-router-dom', async () => {
  const original = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...original,
    MemoryRouter: (props: React.ComponentProps<typeof OriginalMemoryRouter>) => {
      const firstEntry = props.initialEntries?.[0];
      if (typeof firstEntry === 'string') {
        const url = new URL(firstEntry, 'http://localhost');
        window.history.replaceState(null, '', url.pathname + url.search);
      }
      return createElement(original.MemoryRouter, props);
    },
  };
});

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
afterEach(() => {
  server.resetHandlers();
  resetData();
  // nuqs가 history를 패치하므로 테스트 간 전역 상태를 리셋
  delete (history as any).nuqs;
  window.history.replaceState(null, '', '/');
});
afterAll(() => {
  server.close();
});
