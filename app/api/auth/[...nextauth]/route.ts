import NextAuth from "next-auth";
import { buildAuthOptions } from "@/lib/auth-options";

const authHandler = NextAuth(buildAuthOptions());

export { authHandler as GET, authHandler as POST };
