import { renderMarkdown, generateNotePreview } from '@/lib/markdown';

describe('renderMarkdown', () => {
  it('renders heading to HTML', () => {
    const html = renderMarkdown('# Hello World');
    expect(html).toContain('<h1');
    expect(html).toContain('Hello World');
  });

  it('renders bold text', () => {
    const html = renderMarkdown('**bold**');
    expect(html).toContain('<strong>');
    expect(html).toContain('bold');
  });

  it('renders italic text', () => {
    const html = renderMarkdown('*italic*');
    expect(html).toContain('<em>');
    expect(html).toContain('italic');
  });

  it('renders unordered list', () => {
    const html = renderMarkdown('- Item 1\n- Item 2');
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>');
  });

  it('renders ordered list', () => {
    const html = renderMarkdown('1. First\n2. Second');
    expect(html).toContain('<ol>');
    expect(html).toContain('<li>');
  });

  it('renders fenced code block', () => {
    const html = renderMarkdown('```\nconst x = 1;\n```');
    expect(html).toContain('<pre>');
    expect(html).toContain('<code>');
  });

  it('renders inline code', () => {
    const html = renderMarkdown('Use `const` instead of `var`');
    expect(html).toContain('<code>');
  });

  it('renders link', () => {
    const html = renderMarkdown('[Link](https://example.com)');
    expect(html).toContain('<a');
    expect(html).toContain('href="https://example.com"');
  });

  it('renders blockquote', () => {
    const html = renderMarkdown('> A quote');
    expect(html).toContain('<blockquote>');
  });

  it('returns empty string for empty input', () => {
    expect(renderMarkdown('')).toBe('');
  });

  it('does not render raw HTML tags (html: false)', () => {
    const html = renderMarkdown('<script>alert("xss")</script>');
    expect(html).not.toContain('<script>');
  });

  it('returns a string', () => {
    expect(typeof renderMarkdown('hello')).toBe('string');
  });
});

describe('generateNotePreview', () => {
  it('strips heading markers', () => {
    const preview = generateNotePreview('# Title\n\nBody text');
    expect(preview).not.toContain('#');
    expect(preview).toContain('Title');
  });

  it('strips bold markers', () => {
    const preview = generateNotePreview('**bold text**');
    expect(preview).not.toContain('**');
    expect(preview).toContain('bold text');
  });

  it('strips italic markers', () => {
    const preview = generateNotePreview('*italic*');
    expect(preview).not.toContain('*');
    expect(preview).toContain('italic');
  });

  it('strips link syntax and keeps label', () => {
    const preview = generateNotePreview('[Click here](https://example.com)');
    expect(preview).toContain('Click here');
    expect(preview).not.toContain('https://example.com');
  });

  it('limits preview to default 150 chars and appends ellipsis', () => {
    const longText = 'word '.repeat(100);
    const preview = generateNotePreview(longText);
    expect(preview.length).toBeLessThanOrEqual(153); // 150 + '...'
    expect(preview.endsWith('...')).toBe(true);
  });

  it('respects custom maxLength', () => {
    const preview = generateNotePreview('This is a longer text', 10);
    expect(preview.length).toBeLessThanOrEqual(13);
  });

  it('returns full text if shorter than maxLength', () => {
    const preview = generateNotePreview('Short text');
    expect(preview).toBe('Short text');
  });

  it('returns empty string for empty input', () => {
    expect(generateNotePreview('')).toBe('');
  });
});

describe('renderMarkdown plugins', () => {
  it('renders task lists with source line numbers', () => {
    const html = renderMarkdown('Lista\n\n- [ ] yerba\n- [x] azúcar');
    expect(html).toContain('class="contains-task-list"');
    expect(html).toContain('data-task-line="2"');
    expect(html).toMatch(/data-task-line="3" checked/);
    expect(html).not.toContain('[ ]');
  });

  it('renders #tags as links but not headings or code', () => {
    const html = renderMarkdown('# Título\n\nhola #mate y `#no`');
    expect(html).toContain('data-tag="mate"');
    expect(html).not.toContain('data-tag="no"');
    expect(html).toContain('<h1>Título</h1>');
  });

  it('renders wikilinks and marks missing targets', () => {
    const html = renderMarkdown('[[Mate|el mate]] [[Nada]]', { wikilinkExists: (t) => t === 'Mate' });
    expect(html).toContain('data-wikilink="Mate" data-missing="false">el mate</a>');
    expect(html).toContain('data-wikilink="Nada" data-missing="true"');
  });

  it('escapes wikilink content', () => {
    expect(renderMarkdown('[[<img src=x>]]')).not.toContain('<img');
  });

  it('opens external links in a new tab', () => {
    expect(renderMarkdown('[x](https://example.com)')).toContain('target="_blank" rel="noopener noreferrer"');
  });
});

describe('renderMarkdown › hideTrailingTags', () => {
  it('omite el párrafo final si solo tiene etiquetas', () => {
    const html = renderMarkdown('Texto\n\n#dev #minguitod', { hideTrailingTags: true });
    expect(html).toContain('Texto');
    expect(html).not.toContain('md-tag');
  });

  it('mantiene etiquetas mezcladas con texto', () => {
    const html = renderMarkdown('Texto\n\nver #dev', { hideTrailingTags: true });
    expect(html).toContain('md-tag');
  });

  it('sin la opción no omite nada', () => {
    expect(renderMarkdown('Texto\n\n#dev')).toContain('md-tag');
  });
});

describe('generateNotePreview › limpieza extra', () => {
  it('quita fences, citas y etiquetas', () => {
    const preview = generateNotePreview('> "Hola"\n\n```ts\nconst x = 1;\n```\n\n#dev #ideas');
    expect(preview).toBe('"Hola" const x = 1;');
  });
});
