import type { Request, Response } from "express";
import { readCookie } from "./cookies.js";

const cookieName = "flash";
const lifetimeMs = 60_000;

export function setFlash(response: Response, message: string): void {
  response.cookie(cookieName, message, { httpOnly: true, sameSite: "strict", path: "/", maxAge: lifetimeMs });
}

export function takeFlash(request: Request, response: Response): string | null {
  const value = readCookie(request, cookieName);
  if (value === null) {
    return null;
  }
  response.clearCookie(cookieName, { path: "/" });
  try {
    return decodeURIComponent(value);
  } catch (error) {
    if (error instanceof URIError) {
      return null;
    }
    throw error;
  }
}
