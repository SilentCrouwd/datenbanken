import type { NextFunction, Request, Response } from "express";
import { HttpException } from "../../logging/errors/HttpException.js";

export function errorLoggingMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof HttpException) {
    return res.status(err.status).json({ error: err.message });
  }

  return res.status(500).json({ error: "Internal Server Error" });
}
