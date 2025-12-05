import { createAuthClient } from "better-auth/react";

// Create the auth client that connects to the NestJS backend
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001",
});

// Export commonly used hooks and methods
export const { signIn, signUp, signOut, useSession, getSession } = authClient;
