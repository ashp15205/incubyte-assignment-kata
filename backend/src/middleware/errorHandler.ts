import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../errors/AppError';

/**
 * Global Express error-handling middleware.
 * Maps operational AppErrors, Zod validation failures, and unexpected errors
 * into a uniform JSON response structure.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
    });
    return;
  }

  // Express body-parser throws SyntaxError on malformed JSON payloads
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      error: 'Invalid JSON payload',
    });
    return;
  }

  if (err instanceof ZodError) {
    const details = err.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
    res.status(400).json({
      error: details || 'Validation failed',
    });
    return;
  }

  // Prisma constraint / missing record errors
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = (err as { code: string }).code;
    if (code === 'P2002') {
      res.status(409).json({
        error: 'A record with this unique value already exists',
      });
      return;
    }
    if (code === 'P2003') {
      res.status(400).json({
        error: 'Referenced user or event record does not exist',
      });
      return;
    }
    if (code === 'P2025') {
      res.status(404).json({
        error: 'Requested record was not found',
      });
      return;
    }
  }

  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
  });
}
