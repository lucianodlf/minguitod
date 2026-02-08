/**
 * Unit tests for markdown functionality
 */

import { describe, it, expect } from 'vitest';
import { renderMarkdown, generateNotePreview } from '@/lib/markdown';

describe('renderMarkdown', () => {
  it('should render basic markdown to HTML', () => {
    const markdown = '# Hello World';
    const html = renderMarkdown(markdown);
    expect(html).toContain('<h1');
    expect(html).toContain('Hello World');
  });

  it('should render bold text', () => {
    const markdown = '**bold text**';
    const html = renderMarkdown(markdown);
    expect(html).toContain('<strong>');
    expect(html).toContain('bold text');
  });

  it('should render italic text', () => {
    const markdown = '*italic text*';
    const html = renderMarkdown(markdown);
    expect(html).toContain('<em>');
    expect(html).toContain('italic text');
  });

  it('should render lists', () => {
    const markdown = '- Item 1\n- Item 2';
    const html = renderMarkdown(markdown);
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>');
  });

  it('should render code blocks', () => {
    const markdown = '```\nconst x = 1;\n```';
    const html = renderMarkdown(markdown);
    expect(html).toContain('<pre>');
    expect(html).toContain('<code>');
  });

  it('should render links', () => {
    const markdown = '[Link](https://example.com)';
    const html = renderMarkdown(markdown);
    expect(html).toContain('<a');
    expect(html).toContain('href="https://example.com"');
  });

  it('should handle empty input', () => {
    const html = renderMarkdown('');
    expect(html).toBe('');
  });

  it('should sanitize potentially dangerous HTML', () => {
    const markdown = '<script>alert("xss")</script>';
    const html = renderMarkdown(markdown);
    expect(html).not.toContain('<script>');
  });
});

describe('generateNotePreview', () => {
  it('should generate plain text preview from markdown', () => {
    const markdown = '# Title\n\nThis is **bold** text.';
    const preview = generateNotePreview(markdown);
    expect(preview).not.toContain('#');
    expect(preview).not.toContain('**');
    expect(preview).toContain('Title');
    expect(preview).toContain('bold');
  });

  it('should limit preview length', () => {
    const longText = 'a'.repeat(500);
    const preview = generateNotePreview(longText);
    expect(preview.length).toBeLessThan(300);
  });

  it('should handle empty input', () => {
    const preview = generateNotePreview('');
    expect(preview).toBe('');
  });

  it('should remove markdown syntax', () => {
    const markdown = '## Heading\n\n- List item\n- Another item';
    const preview = generateNotePreview(markdown);
    expect(preview).not.toContain('##');
    expect(preview).not.toContain('-');
  });
});
