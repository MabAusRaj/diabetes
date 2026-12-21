import Google from "next-auth/providers/google";
import type { NextAuthOptions } from "next-auth";
const {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  NEXTAUTH_SECRET,
  NEXTAUTH_URL,
} = process.env;
export const enabled = !!(
  GOOGLE_CLIENT_ID &&
  GOOGLE_CLIENT_SECRET &&
  NEXTAUTH_SECRET &&
  NEXTAUTH_URL
);
export const auth: NextAuthOptions = {
  providers: [
    Google({
      clientId: GOOGLE_CLIENT_ID || "",
      clientSecret: GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  callbacks: {
    signIn: ({ profile }) =>
      enabled &&
      (profile as { email_verified?: boolean })?.email_verified === true,
  },
};
