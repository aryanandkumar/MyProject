import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// Mock WebGL/Canvas APIs gently for jsdom component tests
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue(null);
}
