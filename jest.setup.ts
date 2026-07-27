import '@testing-library/jest-dom';

global.ResizeObserver = class { observe(){} unobserve(){} disconnect(){} } as never;
Element.prototype.scrollIntoView = jest.fn();
Element.prototype.hasPointerCapture = jest.fn();
