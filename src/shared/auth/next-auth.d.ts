import type { CurrentUser } from "./types";

declare module "next-auth" {
  /** What the browser receives from `/api/auth/session`. */
  interface Session {
    user: CurrentUser;
  }

  interface User {
    id: string;
    /** Set by `authorize` when the credentials match a mock account. */
    currentUser?: CurrentUser;
  }
}

declare module "next-auth/jwt" {
  /** Encrypted into the httpOnly session cookie. Never sent to the client as JSON. */
  interface JWT {
    provider: "credentials";
    user: CurrentUser;
  }
}
