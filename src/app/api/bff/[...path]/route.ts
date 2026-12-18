import { handleBffRequest } from "@/shared/api/bff.server";

async function handler(request: Request, { params }: RouteContext<"/api/bff/[...path]">) {
  return handleBffRequest(request, (await params).path);
}

export { handler as DELETE, handler as GET, handler as PATCH, handler as POST, handler as PUT };
