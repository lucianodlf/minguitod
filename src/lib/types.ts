// Core data types for the notes app

export interface Note {
  id: string;
  title: string;
  body: string;
  createdAt: Date;
  updatedAt: Date;
  pinned?: boolean;
}

export interface AppSettings {
  maxNoteHeight: number; // in pixels
  theme: 'light' | 'dark';
  viewMode: 'grid' | 'list';
}

export const DEFAULT_SETTINGS: AppSettings = {
  maxNoteHeight: 300,
  theme: 'light',
  viewMode: 'grid',
};
