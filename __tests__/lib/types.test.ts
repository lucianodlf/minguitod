/**
 * Unit tests for type definitions and defaults
 */

import { describe, it, expect } from 'vitest';
import { DEFAULT_SETTINGS } from '@/lib/types';
import type { Note, AppSettings } from '@/lib/types';

describe('Type Definitions', () => {
  describe('Note interface', () => {
    it('should accept valid note object', () => {
      const note: Note = {
        id: '123',
        title: 'Test Note',
        body: 'Test content',
        createdAt: new Date(),
        updatedAt: new Date(),
        pinned: false,
      };

      expect(note.id).toBe('123');
      expect(note.title).toBe('Test Note');
      expect(note.body).toBe('Test content');
      expect(note.createdAt).toBeInstanceOf(Date);
      expect(note.updatedAt).toBeInstanceOf(Date);
      expect(note.pinned).toBe(false);
    });

    it('should allow optional pinned field', () => {
      const note: Note = {
        id: '123',
        title: 'Test Note',
        body: 'Test content',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      expect(note.pinned).toBeUndefined();
    });
  });

  describe('AppSettings interface', () => {
    it('should accept valid settings object', () => {
      const settings: AppSettings = {
        maxNoteHeight: 300,
        theme: 'light',
        viewMode: 'grid',
      };

      expect(settings.maxNoteHeight).toBe(300);
      expect(settings.theme).toBe('light');
      expect(settings.viewMode).toBe('grid');
    });

    it('should accept dark theme', () => {
      const settings: AppSettings = {
        maxNoteHeight: 300,
        theme: 'dark',
        viewMode: 'list',
      };

      expect(settings.theme).toBe('dark');
      expect(settings.viewMode).toBe('list');
    });
  });

  describe('DEFAULT_SETTINGS', () => {
    it('should have correct default values', () => {
      expect(DEFAULT_SETTINGS.maxNoteHeight).toBe(300);
      expect(DEFAULT_SETTINGS.theme).toBe('light');
      expect(DEFAULT_SETTINGS.viewMode).toBe('grid');
    });

    it('should be a valid AppSettings object', () => {
      const settings: AppSettings = DEFAULT_SETTINGS;
      expect(settings).toBeDefined();
    });
  });
});
