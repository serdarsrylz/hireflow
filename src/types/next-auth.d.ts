import "next-auth";

declare module "next-auth" {
  interface Session {
    user?: {
      role?: "admin" | "employee";
      companyId?: number;
    };
  }

  interface User {
    role?: "admin" | "employee";
    companyId?: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: "admin" | "employee";
    companyId?: number;
  }
}

