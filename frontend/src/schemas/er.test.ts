import { describe, it, expect } from 'vitest';
import { weeklyUpdateSchema, stakeholderSchema, erStatusSchema } from './er';

describe('weeklyUpdateSchema', () => {
  it('accepts a valid weekly update', () => {
    const result = weeklyUpdateSchema.safeParse({
      date: '2026-02-22',
      content: 'Made progress on integration.',
      author: 'Alice',
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty content', () => {
    const result = weeklyUpdateSchema.safeParse({
      date: '2026-02-22',
      content: '',
      author: 'Alice',
    });
    expect(result.success).toBe(false);
  });

  it('rejects missing author', () => {
    const result = weeklyUpdateSchema.safeParse({
      date: '2026-02-22',
      content: 'Update text',
    });
    expect(result.success).toBe(false);
  });

  it('rejects content exceeding 5000 chars', () => {
    const result = weeklyUpdateSchema.safeParse({
      date: '2026-02-22',
      content: 'a'.repeat(5001),
      author: 'Alice',
    });
    expect(result.success).toBe(false);
  });
});

describe('stakeholderSchema', () => {
  it('accepts a valid stakeholder', () => {
    const result = stakeholderSchema.safeParse({
      name: 'Bob',
      role: 'VP Engineering',
    });
    expect(result.success).toBe(true);
  });

  it('accepts stakeholder with valid link', () => {
    const result = stakeholderSchema.safeParse({
      name: 'Bob',
      role: 'VP Engineering',
      link: 'https://example.com',
    });
    expect(result.success).toBe(true);
  });

  it('accepts stakeholder with empty link', () => {
    const result = stakeholderSchema.safeParse({
      name: 'Bob',
      role: 'VP Engineering',
      link: '',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid URL for link', () => {
    const result = stakeholderSchema.safeParse({
      name: 'Bob',
      role: 'VP Engineering',
      link: 'not-a-url',
    });
    expect(result.success).toBe(false);
  });

  it('rejects empty name', () => {
    const result = stakeholderSchema.safeParse({
      name: '',
      role: 'VP Engineering',
    });
    expect(result.success).toBe(false);
  });

  it('rejects empty role', () => {
    const result = stakeholderSchema.safeParse({
      name: 'Bob',
      role: '',
    });
    expect(result.success).toBe(false);
  });
});

describe('erStatusSchema', () => {
  it.each(['Discovery', 'Scoping', 'In Progress', 'Completed', 'Closed'])(
    'accepts "%s"',
    (status) => {
      const result = erStatusSchema.safeParse(status);
      expect(result.success).toBe(true);
    },
  );

  it('rejects invalid status', () => {
    const result = erStatusSchema.safeParse('InvalidStatus');
    expect(result.success).toBe(false);
  });
});
