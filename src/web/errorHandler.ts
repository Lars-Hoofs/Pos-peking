import type { NextFunction, Request, Response } from "express";
import { NotFoundError, RuleError } from "../domain/index.js";
import { setFlash } from "./flash.js";
import { ValidationError } from "./input.js";
import { render } from "./render.js";
import { messagePage } from "./views/messagePage.js";

export type ErrorLog = (message: string, error: unknown) => void;

export function errorHandler(log: ErrorLog) {
  return (error: unknown, request: Request, response: Response, next: NextFunction): void => {
    if (response.headersSent) {
      next(error);
      return;
    }
    if (isUserError(error)) {
      showUserError(error, request, response);
      return;
    }
    log(`${request.method} ${request.path} failed`, error);
    render(request, response, messagePage("Er ging iets mis", "De actie is niet uitgevoerd. Probeer het opnieuw."), 500);
  };
}

function isUserError(error: unknown): error is RuleError | NotFoundError | ValidationError {
  return error instanceof RuleError || error instanceof NotFoundError || error instanceof ValidationError;
}

function showUserError(error: Error, request: Request, response: Response): void {
  if (request.method === "POST") {
    setFlash(response, error.message);
    response.redirect(303, previousPath(request));
    return;
  }
  const status = error instanceof NotFoundError ? 404 : 400;
  render(request, response, messagePage("Dat kan niet", error.message), status);
}

function previousPath(request: Request): string {
  const referer = request.get("referer");
  if (referer === undefined || !URL.canParse(referer)) {
    return "/";
  }
  const url = new URL(referer);
  return url.host === request.get("host") ? url.pathname + url.search : "/";
}
