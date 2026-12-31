import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";

export function register(server: McpServer): void {
  server.tool(
    "delete_signing_template",
    "Delete a signing template and the files of its documents. Envelopes created from the template are not affected: each one has its own copy of the documents and keeps the ID and the version of the template.",
    {
      signingTemplateId: z.string().describe("The signing template ID"),
    },
    async ({ signingTemplateId }) => {
      try {
        await getClient().deleteSigningTemplate({ id: signingTemplateId });
        return { content: [{ type: "text", text: `Signing template ${signingTemplateId} deleted successfully.` }] };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }], isError: true };
      }
    }
  );
}
