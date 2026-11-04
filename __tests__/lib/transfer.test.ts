import { unzipSync, strFromU8 } from 'fflate';
import {
  markdownToNote,
  noteToMarkdown,
  parseBackupJson,
  parseFrontmatter,
  parseImportFiles,
  toBackupJson,
  toMarkdownZip,
} from '@/lib/transfer';
import { createNote } from '@/lib/notes';

describe('JSON backup', () => {
  it('round-trips notes with dates', () => {
    const note = createNote({ title: 'Mate', body: 'con #yerba', color: 'mate', pinned: true });
    const [back] = parseBackupJson(toBackupJson([note]));
    expect(back).toMatchObject({ id: note.id, title: 'Mate', color: 'mate', pinned: true });
    expect(back.updatedAt).toBeInstanceOf(Date);
  });

  it('accepts a plain array and drops invalid entries', () => {
    expect(parseBackupJson('[{"title":"a"}, 3, null]')).toHaveLength(1);
  });

  it('rejects JSON without notes', () => {
    expect(() => parseBackupJson('{"x":1}')).toThrow();
  });
});

describe('Markdown', () => {
  it('round-trips frontmatter', () => {
    const note = createNote({ title: 'Receta: "pastafrola"', body: '# Pasos\n- [ ] membrillo #cocina', color: 'madera', archived: true });
    const back = markdownToNote(noteToMarkdown(note));
    expect(back).toMatchObject({ id: note.id, title: note.title, body: note.body, color: 'madera', archived: true, tags: ['cocina'] });
  });

  it('parses block lists in frontmatter', () => {
    expect(parseFrontmatter('---\ntags:\n  - a\n  - b\n---\nbody').data.tags).toEqual(['a', 'b']);
  });

  it('takes the title from the first heading or the filename', () => {
    expect(markdownToNote('# Hola\n\ncuerpo')).toMatchObject({ title: 'Hola', body: 'cuerpo' });
    expect(markdownToNote('cuerpo', 'carpeta/Mi nota.md').title).toBe('Mi nota');
  });
});

describe('ZIP', () => {
  it('exports one file per note, archived in a folder, trash excluded', () => {
    const zip = toMarkdownZip([
      createNote({ title: 'A/B' }),
      createNote({ title: 'A/B' }),
      createNote({ title: 'Viejo', archived: true }),
      createNote({ title: 'Borrada', deletedAt: new Date() }),
    ]);
    const names = Object.keys(unzipSync(zip)).sort();
    expect(names).toEqual(['MinguitoD/A-B (2).md', 'MinguitoD/A-B.md', 'MinguitoD/Archivo/Viejo.md']);
    expect(strFromU8(unzipSync(zip)['MinguitoD/A-B.md'])).toContain('title: "A/B"');
  });

  it('imports zip, md and json files and reports unknown ones', () => {
    const zip = toMarkdownZip([createNote({ title: 'Z' })]);
    const result = parseImportFiles([
      { name: 'backup.zip', data: zip },
      { name: 'suelta.md', data: 'texto' },
      { name: 'foto.png', data: 'x' },
      { name: 'roto.json', data: '{' },
    ]);
    expect(result.notes.map((n) => n.title).sort()).toEqual(['Z', 'suelta']);
    expect(result.skipped).toEqual(['foto.png', 'roto.json']);
  });
});
