import { ValueTransformer } from 'typeorm';

/**
 * Kolom numeric di PostgreSQL dibaca driver sebagai string ("5000.00").
 * Transformer ini mengubahnya menjadi number agar JSON response rapi.
 */
export const numericTransformer: ValueTransformer = {
  to: (value?: number | null) => value,
  from: (value?: string | null) =>
    value === null || value === undefined ? value : parseFloat(value),
};
