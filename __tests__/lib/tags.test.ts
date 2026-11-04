import { extractTags, countTags, hasTag, normalizeTag } from '@/lib/tags';

describe('extractTags', () => {
  it('extracts inline tags, lowercased, sorted and unique', () => {
    expect(extractTags('Comprar #Mate y #yerba, otra vez #mate')).toEqual(['mate', 'yerba']);
  });

  it('supports nested tags and accents', () => {
    expect(extractTags('#proyecto/minguitod #café')).toEqual(['café', 'proyecto/minguitod']);
  });

  it('ignores headings, numbers, anchors and code', () => {
    const body = ['# Título', 'issue #123', 'https://x.com/a#ancla', '`#nope`', '```', '#tampoco', '```', '#si'].join('\n');
    expect(extractTags(body)).toEqual(['si']);
  });

  it('accepts a tag after an opening parenthesis', () => {
    expect(extractTags('(ver #pendiente)')).toEqual(['pendiente']);
  });
});

describe('countTags / hasTag', () => {
  it('counts tag usage across notes', () => {
    expect(countTags([{ tags: ['a', 'b'] }, { tags: ['a'] }, {}])).toEqual([
      { tag: 'a', count: 2 },
      { tag: 'b', count: 1 },
    ]);
  });

  it('matches parent tags against subtags', () => {
    expect(hasTag(['proyecto/minguitod'], 'proyecto')).toBe(true);
    expect(hasTag(['proyectos'], 'proyecto')).toBe(false);
    expect(hasTag(undefined, 'x')).toBe(false);
  });

  it('normalizes trailing slashes and case', () => {
    expect(normalizeTag('Proyecto/')).toBe('proyecto');
  });
});
