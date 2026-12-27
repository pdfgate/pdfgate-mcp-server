import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { readFileSync } from "node:fs";
import path from "node:path";
import { getClient } from "../client.js";

export function register(server: McpServer): void {
  server.tool(
    "update_branding",
    "Update a branding. Only the fields you pass change. The update applies to every envelope that uses the branding, including envelopes that were already sent. The address of a replaced logo keeps working. The ending of logoUrl follows the file type, so it changes when a PNG is replaced with a JPG. The new image can take up to 10 minutes to appear.",
    {
      brandingId: z.string().describe("The branding ID"),
      name: z.string().max(100).optional().describe("New name of the branding"),
      logoPath: z
        .string()
        .optional()
        .describe("Absolute local path to a new logo image, a .png/.jpg file of 200 KB or less"),
      primaryColor: z
        .string()
        .nullable()
        .optional()
        .describe("New colour as a hex value such as #0055d4. Pass null to remove the colour"),
      isDefault: z
        .boolean()
        .optional()
        .describe("true makes this the default branding of the account, false removes the mark from it"),
      metadata: z.record(z.unknown()).optional().describe("Replacement custom metadata"),
    },
    async ({ brandingId, name, logoPath, primaryColor, isDefault, metadata }) => {
      try {
        const logo = logoPath
          ? { name: path.basename(logoPath), data: readFileSync(logoPath) }
          : undefined;
        const result = await getClient().updateBranding({
          id: brandingId,
          name,
          logo,
          primaryColor,
          isDefault,
          metadata,
        });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }], isError: true };
      }
    }
  );
}
