import type { NextFunction, Request, Response } from "express";
import { Role, Staff } from "../domain/index.js";
import { readCookie } from "./cookies.js";
import { SessionStore } from "./sessionStore.js";

const cookieName = "session";

export function setSessionCookie(response: Response, token: string): void {
  response.cookie(cookieName, token, {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    maxAge: SessionStore.lifetimeMs,
  });
}

export function clearSessionCookie(response: Response): void {
  response.clearCookie(cookieName, { path: "/" });
}

export function sessionToken(request: Request): string | null {
  return readCookie(request, cookieName);
}

export function requireLogin(sessions: SessionStore) {
  return (request: Request, response: Response, next: NextFunction): void => {
    const token = sessionToken(request);
    const staff = token === null ? null : sessions.find(token);
    if (staff === null) {
      response.redirect(303, "/login");
      return;
    }
    response.locals["staff"] = staff;
    next();
  };
}

export function requireRole(role: Role) {
  return (_request: Request, response: Response, next: NextFunction): void => {
    const staff = currentStaff(response);
    if (!staff.hasRole(role)) {
      response.redirect(303, homePath(staff));
      return;
    }
    next();
  };
}

export function findStaff(response: Response): Staff | null {
  const staff: unknown = response.locals["staff"];
  return staff instanceof Staff ? staff : null;
}

export function currentStaff(response: Response): Staff {
  const staff = findStaff(response);
  if (staff === null) {
    throw new Error("This route needs a logged-in staff member, but requireLogin did not run before it.");
  }
  return staff;
}

export function homePath(staff: Staff): string {
  return staff.hasRole(Role.Kitchen) ? "/tickets" : "/tables";
}
