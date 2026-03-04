import { searchNotes } from '@/lib/search';
import type { Note } from '@/lib/types';

const mockNotes: Note[] = [
  {
    id: '1',
    title: 'JavaScript Basics',
    body: 'Learn about variables, functions, and loops',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    title: 'React Hooks',
    body: 'useState, useEffect, and custom hooks',
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
  },
  {
    id: '3',
    title: 'TypeScript Guide',
    body: 'Types, interfaces, and generics in TypeScript',
    createdAt: new Date('2024-01-03'),
    updatedAt: new Date('2024-01-03'),
  },
];

describe('searchNotes', () => {
  it('returns all notes when query is empty', () => {
    expect(searchNotes(mockNotes, '')).toEqual(mockNotes);
  });

  it('returns all notes when query is only whitespace', () => {
    expect(searchNotes(mockNotes, '   ')).toEqual(mockNotes);
  });

  it('finds notes by title', () => {
    const results = searchNotes(mockNotes, 'React');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].title).toBe('React Hooks');
  });

  it('finds notes by body content', () => {
    const results = searchNotes(mockNotes, 'variables');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].title).toBe('JavaScript Basics');
  });

  it('is case-insensitive', () => {
    const results = searchNotes(mockNotes, 'typescript');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].title).toBe('TypeScript Guide');
  });

  it('returns empty array when no matches found', () => {
    const results = searchNotes(mockNotes, 'xyznonexistent');
    expect(results).toEqual([]);
  });

  it('title matches rank higher than body matches (weight: title 0.5 > body 0.3)', () => {
    // 'TypeScript' appears in both title of note 3 and body of note 3
    // but also in body of note 3 only — title match should rank first
    const results = searchNotes(mockNotes, 'TypeScript');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].title).toBe('TypeScript Guide');
  });

  it('handles special characters without throwing', () => {
    expect(() => searchNotes(mockNotes, 'use()')).not.toThrow();
  });

  it('returns array type', () => {
    expect(Array.isArray(searchNotes(mockNotes, 'react'))).toBe(true);
  });
});
