import { readJsonBody, requestOrigin, withErrorHandling } from "@/lib/api";
import { clockForRequest } from "@/lib/clock";
import { parseCreatePasteRequest } from "@/lib/paste-validation";
import { pasteService } from "@/lib/services";

export const POST = withErrorHandling(async (request: Request) => {
  const createRequest = parseCreatePasteRequest(await readJsonBody(request));
  const id = await pasteService.create(createRequest, clockForRequest(request.headers));
  return Response.json({ id, url: `${requestOrigin(request)}/p/${id}` }, { status: 201 });
});
