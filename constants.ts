import { Voice } from './types';

export const VOICES: Voice[] = [
  { id: 'Kore', name: 'The Narrator', avatar: 'N', color: 'cyan', language: 'en' },
  { id: 'Puck', name: 'The Maverick', avatar: 'M', color: 'fuchsia', language: 'en' },
  { id: 'Fenrir', name: 'The Sage', avatar: 'S', color: 'lime', language: 'en' },
  { id: 'Charon', name: 'The Innovator', avatar: 'I', color: 'amber', language: 'en' },
  
  // Russian voices
  { id: 'Zephyr', name: 'The Orator', avatar: 'O', color: 'sky', language: 'ru' },
  { id: 'Kore', name: 'The Commander', avatar: 'C', color: 'red', language: 'ru' },
  { id: 'Puck', name: 'The Trickster', avatar: 'K', color: 'indigo', language: 'ru' },
  { id: 'Fenrir', name: 'The Mentor', avatar: 'E', color: 'teal', language: 'ru' },

  // Uzbek voices
  { id: 'Zephyr', name: 'The Storyteller', avatar: 'T', color: 'emerald', language: 'uz' },
  { id: 'Puck', name: 'The Poet', avatar: 'P', color: 'rose', language: 'uz' },
  { id: 'Kore', name: 'The Historian', avatar: 'H', color: 'orange', language: 'uz' },
  { id: 'Charon', name: 'The Futurist', avatar: 'F', color: 'purple', language: 'uz' },
];

export const LANGUAGES = [
    { code: 'all', name: 'All Languages', speechLangCode: '' },
    { code: 'en', name: 'English', speechLangCode: 'en-US' },
    { code: 'ru', name: 'Russian', speechLangCode: 'ru-RU' },
    { code: 'uz', name: 'Uzbek', speechLangCode: 'uz-UZ' },
];

export const MOODS = ['Normal', 'Cheerful', 'Calm', 'Excited'];