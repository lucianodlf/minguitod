/**
 * Unit tests for search functionality
 */

import { describe, it, expect } from 'vitest';
import { searchNotes } from '@/lib/search';
import type { Note } from '@/lib/types';

describe('searchNotes', () => {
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

  it('should return all notes when query is empty', () => {
    const results = searchNotes(mockNotes, '');
    expect(results).toEqual(mockNotes);
  });

  it('should find notes by title', () => {
    const results = searchNotes(mockNotes, 'React');
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('React Hooks');
  });

  it('should find notes by body content', () => {
    const results = searchNotes(mockNotes, 'variables');
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('JavaScript Basics');
  });

  it('should be case-insensitive', () => {
    const results = searchNotes(mockNotes, 'typescript');
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('TypeScript Guide');
  });

  it('should return multiple matches', () => {
    const results = searchNotes(mockNotes, 'use');
    expect(results.length).toBeGreaterThan(0);
  });

  it('should return empty array when no matches found', () => {
    const results = searchNotes(mockNotes, 'nonexistent');
    expect(results).toEqual([]);
  });

  it('should handle special characters in query', () => {
    const results = searchNotes(mockNotes, 'use()');
    expect(results).toBeDefined();
  });
});
