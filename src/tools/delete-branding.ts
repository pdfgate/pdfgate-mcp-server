import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";

export function register(server: McpServer): void {
  server.tool(
    "delete_branding",
    "Delete a branding. Envelopes that use it, including envelopes that were already sent, show the PDFGate logo and colours from then on. When the default branding is deleted, the account has no default until another one is marked.",
    {
      brandingId: z.string().describe("The branding ID"),
    },
    async ({ brandingId }) => {
      try {
        await getClient().deleteBranding({ id: brandingId });
        return { content: [{ type: "text", text: `Branding ${brandingId} deleted successfully.` }] };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }], isError: true };
      }
    }
  );
}
