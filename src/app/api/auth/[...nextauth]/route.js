import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { encode } from "next-auth/jwt";

// How long a login lasts without activity. Each visit to the admin extends
// it again. "Remember me" on the login page picks the longer one.
const DAY = 24 * 60 * 60;
const SESSION_SECONDS = DAY;
const REMEMBER_ME_SECONDS = 30 * DAY;

const sessionSeconds = (token) => (token?.remember ? REMEMBER_ME_SECONDS : SESSION_SECONDS);

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text", placeholder: "admin" },
        password: { label: "Password", type: "password" },
        remember: { label: "Remember me", type: "checkbox" }
      },
      async authorize(credentials) {
        const adminUser = process.env.ADMIN_USER;
        const adminPass = process.env.ADMIN_PASS;
        if (credentials.username === adminUser && credentials.password === adminPass) {
          return {
            id: 1,
            name: "Admin",
            email: "admin@example.com",
            remember: credentials.remember === "true"
          };
        }
        return null;
      }
    })
  ],
  session: {
    strategy: "jwt",
    // Upper limit for the cookie; each token carries its own, shorter or
    // equal, expiry (see jwt.encode below).
    maxAge: REMEMBER_ME_SECONDS
  },
  jwt: {
    // Give each login token its own lifetime: 1 day, or 30 days with
    // "Remember me". Everything that reads the token (middleware getToken,
    // getServerSession, /api/auth/session) rejects it once that has passed.
    encode: (params) => encode({ ...params, maxAge: sessionSeconds(params.token) })
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.remember = Boolean(user.remember);
      }
      return token;
    },
    async session({ session, token }) {
      session.expires = new Date(Date.now() + sessionSeconds(token) * 1000).toISOString();
      return session;
    }
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/login"
  }
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
