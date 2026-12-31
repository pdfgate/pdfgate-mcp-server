import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";

export function register(server: McpServer): void {
  server.tool(
    "get_signing_template",
    "Retrieve a signing template by ID, with its documents, the roles of each document and the fields of each role.",
    {
      signingTemplateId: z.string().describe("The signing template ID"),
    },
    async ({ signingTemplateId }) => {
      try {
        const result = await getClient().getSigningTemplate({ id: signingTemplateId });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }], isError: true };
      }
    }
  );
}
