import { extractWikilinks, getBacklinks, parseWikilink, resolveWikilink } from '@/lib/links';

const note = (id: string, title: string, body = '') => ({ id, title, body });

describe('parseWikilink', () => {
  it('parses target, alias and heading', () => {
    expect(parseWikilink('Receta|la receta')).toEqual({ target: 'Receta', heading: undefined, label: 'la receta' });
    expect(parseWikilink('Receta#Pasos')).toEqual({ target: 'Receta', heading: 'Pasos', label: 'Receta#Pasos' });
  });

  it('returns null for empty links', () => {
    expect(parseWikilink('  ')).toBeNull();
  });
});

describe('extractWikilinks', () => {
  it('finds links outside code', () => {
    const links = extractWikilinks('Ver [[Mate]] y [[Bar|el bar]]\n`[[no]]`');
    expect(links.map((l) => l.target)).toEqual(['Mate', 'Bar']);
  });
});

describe('resolveWikilink / getBacklinks', () => {
  const notes = [note('1', 'Mate', 'Con [[bizcochitos]]'), note('2', 'Bizcochitos', 'Van con [[Mate]]'), note('3', 'Otra', '[[mate|el mate]]')];

  it('resolves titles case-insensitively', () => {
    expect(resolveWikilink(notes, 'BIZCOCHITOS')?.id).toBe('2');
    expect(resolveWikilink(notes, 'Nada')).toBeUndefined();
  });

  it('lists notes that link to a note', () => {
    expect(getBacklinks(notes, notes[0]).map((n) => n.id)).toEqual(['2', '3']);
  });

  it('returns nothing for untitled notes', () => {
    expect(getBacklinks(notes, { id: 'x', title: '' })).toEqual([]);
  });
});
