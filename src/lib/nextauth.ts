import CredentialsProvider from "next-auth/providers/credentials";
import type { NextAuthOptions } from "next-auth";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

function normalizeHost(hostname: string) {
  // Remove port and common prefixes (e.g. "www.").
  return hostname.replace(/^www\./i, "").split(":")[0];
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Hireflow",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const email = credentials?.email?.toString().trim().toLowerCase();
        const password = credentials?.password?.toString();

        if (!email || !password) return null;

        const hostHeader =
          (req?.headers?.get("x-forwarded-host") ??
            req?.headers?.get("host") ??
            "") as string;

        const domain = hostHeader ? normalizeHost(hostHeader) : null;
        if (!domain) return null;

        const company = await prisma.company.findUnique({
          where: { domain },
          select: { id: true },
        });
        if (!company) return null;

        const user = await prisma.user.findUnique({
          where: {
            companyId_email: {
              companyId: company.id,
              email,
            },
          },
        });

        if (!user) return null;

        const passwordValid = await bcrypt.compare(password, user.passwordHash);
        if (!passwordValid) return null;

        // NextAuth will put this into the JWT via the `jwt` callback.
        return {
          id: String(user.id),
          email: user.email,
          name: user.name,
          role: user.role,
          companyId: user.companyId,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const typedUser = user as {
          role?: "admin" | "employee";
          companyId?: number;
        };
        token.role = typedUser.role;
        token.companyId = typedUser.companyId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role;
        session.user.companyId = token.companyId;
      }
      return session;
    },
    async signIn({ user }) {
      const role = (user as { role?: "admin" | "employee" } | undefined)?.role;
      if (role === "admin") return "/admin/dashboard";
      return "/employee/dashboard";
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

