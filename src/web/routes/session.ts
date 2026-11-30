import { Router } from "express";
import type { AuthService } from "../../logic/index.js";
import { clearSessionCookie, homePath, sessionToken, setSessionCookie } from "../auth.js";
import { accessCode, formFields, id } from "../input.js";
import { render } from "../render.js";
import type { SessionStore } from "../sessionStore.js";
import { loginPage } from "../views/loginPage.js";

export function sessionRoutes(auth: AuthService, sessions: SessionStore): Router {
  const router = Router();

  router.get("/login", async (request, response) => {
    render(request, response, loginPage(await auth.getStaff()));
  });

  router.post("/login", async (request, response) => {
    const fields = formFields(request.body);
    const staff = await auth.logIn(id(fields["staffId"], "De naam"), accessCode(fields["code"]));
    setSessionCookie(response, sessions.start(staff));
    response.redirect(303, homePath(staff));
  });

  router.post("/logout", (request, response) => {
    const token = sessionToken(request);
    if (token !== null) {
      sessions.end(token);
    }
    clearSessionCookie(response);
    response.redirect(303, "/login");
  });

  return router;
}
