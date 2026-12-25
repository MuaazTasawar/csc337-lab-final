import type { Role } from "@/lib/types";

declare module "next-auth" {
  interface User {
    id: string;
    role: Role;
    accessToken: string;
  }
  interface Session {
    user: { id: string; name?: string | null; role: Role };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    accessToken: string;
  }
}
