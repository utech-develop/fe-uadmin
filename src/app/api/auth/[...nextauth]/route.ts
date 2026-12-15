import NextAuth from "next-auth";

import { getAuthOptions } from "@/shared/auth/auth-options.server";

type Context = { params: Promise<{ nextauth: string[] }> };

function handler(request: Request, context: Context) {
  return NextAuth(request as never, context as never, getAuthOptions());
}

export { handler as GET, handler as POST };
