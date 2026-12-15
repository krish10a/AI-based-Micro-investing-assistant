/**
 * Utility functions for data validation
 */

export function isValidNumber(value: unknown): value is number {
  return typeof value === 'number' && !isNaN(value) && isFinite(value);
}

export function isValidString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

export function isValidArray<T>(value: unknown): value is T[] {
  return Array.isArray(value);
}

export function isValidObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function safeParseNumber(value: unknown, defaultValue: number = 0): number {
  if (isValidNumber(value)) {
    return value;
  }
  return defaultValue;
}

export function safeParseString(value: unknown, defaultValue: string = ''): string {
  if (isValidString(value)) {
    return value.trim();
  }
  return defaultValue;
}