import { withErrorHandling } from "@/lib/api";
import { clockForRequest } from "@/lib/clock";
import { pasteService } from "@/lib/services";

// Each successful fetch counts as one view.
export const GET = withErrorHandling(
  async (request: Request, ctx: RouteContext<"/api/pastes/[id]">) => {
    const { id } = await ctx.params;
    const paste = await pasteService.view(id, clockForRequest(request.headers));
    return Response.json(paste, { headers: { "Cache-Control": "no-store" } });
  }
);
