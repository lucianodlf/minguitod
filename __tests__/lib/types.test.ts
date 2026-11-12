import { DEFAULT_SETTINGS } from '@/lib/types';
import type { Note, AppSettings } from '@/lib/types';

describe('Note interface', () => {
  it('accepts a valid note object', () => {
    const note: Note = {
      id: 'abc-123',
      title: 'Test Note',
      body: 'Test content',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    };
    expect(note.id).toBe('abc-123');
    expect(note.title).toBe('Test Note');
    expect(note.createdAt).toBeInstanceOf(Date);
  });

  it('allows optional pinned field to be undefined', () => {
    const note: Note = {
      id: '1',
      title: 'Note',
      body: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    expect(note.pinned).toBeUndefined();
  });

  it('accepts pinned: true', () => {
    const note: Note = {
      id: '1',
      title: 'Pinned',
      body: '',
      createdAt: new Date(),
      updatedAt: new Date(),
      pinned: true,
    };
    expect(note.pinned).toBe(true);
  });
});

describe('AppSettings interface', () => {
  it('accepts valid settings', () => {
    const settings: AppSettings = {
      maxNoteHeight: 300,
      theme: 'light',
      viewMode: 'grid',
      lineNumbers: false,
    };
    expect(settings.maxNoteHeight).toBe(300);
    expect(settings.theme).toBe('light');
    expect(settings.viewMode).toBe('grid');
  });

  it('accepts dark theme and list viewMode', () => {
    const settings: AppSettings = {
      maxNoteHeight: 400,
      theme: 'dark',
      viewMode: 'list',
      lineNumbers: true,
    };
    expect(settings.theme).toBe('dark');
    expect(settings.viewMode).toBe('list');
  });
});

describe('DEFAULT_SETTINGS', () => {
  it('has correct default values', () => {
    expect(DEFAULT_SETTINGS.maxNoteHeight).toBe(320);
    expect(DEFAULT_SETTINGS.lineNumbers).toBe(false);
    expect(DEFAULT_SETTINGS.theme).toBe('system');
    expect(DEFAULT_SETTINGS.viewMode).toBe('grid');
  });

  it('is a valid AppSettings object', () => {
    const s: AppSettings = DEFAULT_SETTINGS;
    expect(s).toBeDefined();
  });
});
