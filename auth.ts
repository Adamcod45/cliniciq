// Google sign-in with Auth.js (next-auth v5). Install: npm i next-auth@beta

import NextAuth from "next-auth";
import type { DefaultSession } from "next-auth";
import Google from "next-auth/providers/google";

declare module "next-auth" {
  interface Session {
    user: { verified: boolean } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    verified?: boolean;
  }
}

// A "verified" doctor is allowed into the dashboard. Until licence checks are stored
// in a database, this is a list of emails in AUTH_VERIFIED_EMAILS (comma separated).
// With no list: everyone is verified in development, nobody is in production.
export const isVerifiedEmail = (email?: string | null) => {
  if (!email) return false;
  const list = (process.env.AUTH_VERIFIED_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (list.length > 0) return list.includes(email.toLowerCase());
  return process.env.NODE_ENV !== "production";
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    // Only accept Google accounts whose email Google has confirmed.
    async signIn({ account, profile }) {
      if (account?.provider === "google") return profile?.email_verified === true;
      return true;
    },
    async jwt({ token }) {
      token.verified = isVerifiedEmail(token.email);
      return token;
    },
    async session({ session, token }) {
      session.user.verified = Boolean(token.verified);
      return session;
    },
  },
});
