import type { DefaultSession } from "next-auth";

type AppRole = "ADMIN" | "WORKER";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: AppRole;
      fullName: string;
      username: string;
    } & DefaultSession["user"];
  }

  interface User {
    role: AppRole;
    fullName: string;
    username: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: AppRole;
    fullName: string;
    username: string;
  }
}
