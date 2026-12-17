import { describe, expect, it } from 'vitest';
import { isValidExternalUrl, validateAssignmentForm } from '../utils/validation';

describe('isValidExternalUrl', () => {
  it('accepts valid https and http URLs', () => {
    expect(isValidExternalUrl('https://drive.google.com/drive/folders/abc123')).toBe(true);
    expect(isValidExternalUrl('http://localhost:3000/folder')).toBe(true);
  });

  it('rejects javascript:, data:, and malformed URLs', () => {
    expect(isValidExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isValidExternalUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isValidExternalUrl('not-a-url')).toBe(false);
    expect(isValidExternalUrl('')).toBe(false);
  });
});

describe('validateAssignmentForm', () => {
  it('requires selected students when targetAudience is selected', () => {
    const errors = validateAssignmentForm({
      title: 'Valid Assignment Title',
      description: 'Valid description with enough characters.',
      dueDate: '2026-12-20T17:30',
      driveLink: 'https://drive.google.com/drive/folders/test',
      targetAudience: 'selected',
      assignedStudentIds: [],
    });

    expect(errors.assignedStudentIds).toBeDefined();
    expect(errors.title).toBeUndefined();
    expect(errors.driveLink).toBeUndefined();
  });

  it('passes with valid complete form values', () => {
    const errors = validateAssignmentForm({
      title: 'System Design Lab',
      description: 'Submit your architecture diagram and latency calculations.',
      dueDate: '2026-12-20T17:30',
      driveLink: 'https://drive.google.com/drive/folders/test',
      targetAudience: 'all',
      assignedStudentIds: ['student-1'],
    });

    expect(Object.keys(errors)).toHaveLength(0);
  });
});
