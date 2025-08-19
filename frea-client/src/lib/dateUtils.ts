/**
 * Utility functions for safe date operations in the chat system
 */

/**
 * Safely converts a value to a Date object
 * @param value - The value to convert (Date, string, or number)
 * @returns A Date object or null if conversion fails
 */
export function safeDate(value: Date | string | number | null | undefined): Date | null {
  if (!value) return null;
  
  try {
    if (value instanceof Date) {
      return isNaN(value.getTime()) ? null : value;
    }
    
    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
  } catch {
    return null;
  }
}

/**
 * Formats a timestamp for display
 * @param timestamp - The timestamp to format
 * @returns Formatted time string or empty string if invalid
 */
export function formatTimestamp(timestamp: Date | string | number | null | undefined): string {
  const date = safeDate(timestamp);
  if (!date) return '';
  
  try {
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } catch {
    return '';
  }
}

/**
 * Formats a date for display
 * @param date - The date to format
 * @returns Formatted date string or empty string if invalid
 */
export function formatDate(date: Date | string | number | null | undefined): string {
  const safeDateObj = safeDate(date);
  if (!safeDateObj) return '';
  
  try {
    return safeDateObj.toLocaleDateString();
  } catch {
    return '';
  }
}

/**
 * Gets relative time (e.g., "2 hours ago")
 * @param date - The date to get relative time for
 * @returns Relative time string or empty string if invalid
 */
export function getRelativeTime(date: Date | string | number | null | undefined): string {
  const safeDateObj = safeDate(date);
  if (!safeDateObj) return '';
  
  try {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - safeDateObj.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    
    return safeDateObj.toLocaleDateString();
  } catch {
    return '';
  }
}
