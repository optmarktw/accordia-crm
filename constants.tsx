
import React from 'react';

export const COLORS = {
  primary: '#1e3a8a',
  primaryHover: '#1e40af',
  background: '#ffffff',
  foreground: '#1f2937',
  muted: '#f3f4f6',
  mutedForeground: '#6b7280',
  border: '#e5e7eb',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
};

export const CATEGORY_COLORS: Record<string, string> = {
  A: '#3b82f6', // Q1 Blue
  B: '#10b981', // Q2 Green
  C: '#f59e0b', // Q3 Amber
  D: '#8b5cf6', // Q4 Purple
};

export const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  A: 'Q1 Deadline (Jan - Mar)',
  B: 'Q2 Deadline (Apr - Jun)',
  C: 'Q3 Deadline (Jul - Sep)',
  D: 'Q4 Deadline (Oct - Dec)',
};

export const SPACING = {
  1: '0.25rem',
  2: '0.5rem',
  3: '0.75rem',
  4: '1rem',
  5: '1.25rem',
  6: '1.5rem',
  8: '2rem',
  10: '2.5rem',
  12: '3rem',
};