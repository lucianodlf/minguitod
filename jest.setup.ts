import '@testing-library/jest-dom';

global.ResizeObserver = class { observe(){} unobserve(){} disconnect(){} } as never;
Element.prototype.scrollIntoView = jest.fn();
Element.prototype.hasPointerCapture = jest.fn();

// jsdom no expone crypto.randomUUID; se usa el de Node.
import { randomUUID } from 'node:crypto';
if (!globalThis.crypto?.randomUUID) {
  Object.defineProperty(globalThis.crypto ?? (globalThis.crypto = {} as Crypto), 'randomUUID', { value: randomUUID });
}
