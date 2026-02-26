import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import {
  HttpException,
  ConflictException,
  NotFoundException,
  BadRequestException,
  ValidationException,
} from "../exceptions";
import { formatErrorResponse, formatZodErrors } from "../utils";

/**
 * Global error handler middleware for Express
 * Handles all types of errors and returns consistent error responses
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {

  console.error(
    {
      err,
      method: req.method,
      url: req.url,
      userAgent: req.headers["user-agent"],
      ip: req.ip,
      errorType: err.constructor.name,
      statusCode: res.statusCode || 500,
    },
    "Error occurred"
  );

  if (res.headersSent) {
    console.warn("Headers already sent, delegating to default Express error handler");
    return next(err);
  }

  // Handle custom HTTP exceptions
  if (err instanceof HttpException) {
    res.status(err.statusCode).json(err.toJSON());
    return;
  }

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const fieldErrors = formatZodErrors(err);
    const validationException = new ValidationException(
      "Validation failed",
      fieldErrors
    );
    res
      .status(validationException.statusCode)
      .json(validationException.toJSON());
    return;
  }

  // Handle Prisma errors
  // if (err instanceof Prisma.PrismaClientKnownRequestError) {
  //   const exception = handlePrismaError(err);
  //   res.status(exception.statusCode).json(exception.toJSON());
  //   return;
  // }

  // Handle Prisma validation errors
  // if (err instanceof Prisma.PrismaClientValidationError) {
  //   const exception = new BadRequestException("Invalid request data");
  //   res.status(exception.statusCode).json(exception.toJSON());
  //   return;
  // }

  // Handle unexpected errors
  const response = formatErrorResponse(
    "Internal server error",
    "INTERNAL_ERROR"
  );
  res.status(500).json(response);
}

/**
 * Handle specific Prisma error codes and return appropriate exception
 */
// function handlePrismaError(
//   err: Prisma.PrismaClientKnownRequestError
// ): HttpException {
//   switch (err.code) {
//     case "P2002": // Unique constraint violation
//       return new ConflictException("Resource already exists", {
//         field: err.meta?.target,
//         value: err.meta?.target,
//       });

//     case "P2025": // Record not found
//       return new NotFoundException(
//         "Record not found",
//         err.meta?.cause as string
//       );

//     case "P2003": // Foreign key constraint violation
//       return new BadRequestException("Foreign key constraint violation", {
//         field: err.meta?.field_name,
//       });

//     case "P2014": // Required relation is missing
//       return new BadRequestException("Required relation is missing", {
//         relation: err.meta?.relation_name,
//       });

//     default:
//       return new HttpException(
//         500,
//         "Database error",
//         { code: err.code },
//         "DATABASE_ERROR"
//       );
//   }
// }

export function notFoundHandler(req: Request, res: Response): void {
  // const logger = req.logger || createRequestLogger(req);
  const exception = new NotFoundException(
    `Route ${req.method} ${req.path} not found`,
    `${req.method} ${req.path}`
  );

  console.warn(
    {
      method: req.method,
      path: req.path,
      statusCode: 404,
    },
    "Route not found"
  );

  res.status(exception.statusCode).json(exception.toJSON());
}
