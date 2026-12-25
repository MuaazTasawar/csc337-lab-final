import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { ApiError, api } from "./api";
import { CORRELATION_HEADER } from "./logger";
import type { Role } from "./types";

const EIGHT_HOURS = 8 * 60 * 60; // same lifetime as the API's own token

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: EIGHT_HOURS },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { username: {}, password: { type: "password" } },
      async authorize(credentials, req) {
        try {
          const { accessToken, user } = await api<{
            accessToken: string;
            user: { id: number; username: string; name: string; role: Role };
          }>("/auth/login", {
            method: "POST",
            body: { username: credentials?.username ?? "", password: credentials?.password ?? "" },
            correlationId: req.headers?.[CORRELATION_HEADER],
          });
          return { id: String(user.id), name: user.name, role: user.role, accessToken };
        } catch (err) {
          if (err instanceof ApiError && err.status === 401) return null; // wrong username or password
          throw new Error("ApiUnavailable");
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    // The browser can read the session, so it gets the role but never the access token.
    session({ session, token }) {
      session.user = { id: token.id, name: token.name, role: token.role };
      return session;
    },
  },
};
