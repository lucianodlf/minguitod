# Unit Tests

This directory contains unit tests for the Notes App.

## Test Framework

- **Vitest** - Fast unit test framework
- **Testing Library** - React component testing utilities
- **jsdom** - DOM implementation for Node.js

## Running Tests

### Install Test Dependencies

```bash
bun add -d vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom
```

### Run Tests

```bash
# Run all tests
bun test

# Run tests in watch mode
bun test --watch

# Run tests with coverage
bun test --coverage
```

## Test Structure

```
__tests__/
├── lib/
│   ├── search.test.ts      # Search functionality tests
│   ├── markdown.test.ts    # Markdown rendering tests
│   └── types.test.ts       # Type definitions tests
└── README.md               # This file
```

## Test Coverage

### Current Tests

1. **Search Tests** (`lib/search.test.ts`)
   - Empty query handling
   - Title search
   - Body content search
   - Case-insensitive search
   - Multiple matches
   - No matches
   - Special characters

2. **Markdown Tests** (`lib/markdown.test.ts`)
   - Basic markdown rendering
   - Bold and italic text
   - Lists
   - Code blocks
   - Links
   - HTML sanitization
   - Preview generation
   - Length limiting

3. **Type Tests** (`lib/types.test.ts`)
   - Note interface validation
   - AppSettings interface validation
   - Default settings verification

## Writing New Tests

### Example Test

```typescript
import { describe, it, expect } from 'vitest';
import { myFunction } from '@/lib/myModule';

describe('myFunction', () => {
  it('should do something', () => {
    const result = myFunction('input');
    expect(result).toBe('expected output');
  });
});
```

### Best Practices

1. **Descriptive Names**: Use clear test descriptions
2. **Arrange-Act-Assert**: Structure tests clearly
3. **Isolation**: Each test should be independent
4. **Coverage**: Test edge cases and error conditions
5. **Mocking**: Mock external dependencies when needed

## Future Test Additions

- Component tests for React components
- Integration tests for user flows
- E2E tests with Playwright
- Performance tests
- Accessibility tests

## CI/CD Integration

Add to your CI pipeline:

```yaml
- name: Run tests
  run: bun test
```

## Troubleshooting

### Common Issues

**Issue: Module not found**
- Ensure path aliases are configured in `vitest.config.ts`
- Check that `@/` points to `src/` directory

**Issue: DOM not available**
- Verify `environment: 'jsdom'` in vitest config
- Install jsdom: `bun add -d jsdom`

**Issue: React hooks error**
- Use `@testing-library/react` for component tests
- Wrap components in proper test providers

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)
- [Jest DOM Matchers](https://github.com/testing-library/jest-dom)
