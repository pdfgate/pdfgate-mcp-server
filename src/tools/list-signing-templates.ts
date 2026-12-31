import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";

export function register(server: McpServer): void {
  server.tool(
    "list_signing_templates",
    "List the signing templates of your account, newest first, with their documents, roles and fields. Signing templates built in the dashboard are returned too.",
    {
      page: z.number().int().min(1).optional().describe("Page to return, starting from 1. Defaults to 1"),
      limit: z.number().int().min(1).max(100).optional().describe("Signing templates per page, from 1 to 100. Defaults to 20"),
    },
    async ({ page, limit }) => {
      try {
        const result = await getClient().listSigningTemplates({ page, limit });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }], isError: true };
      }
    }
  );
}
