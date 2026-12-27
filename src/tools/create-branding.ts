import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { readFileSync } from "node:fs";
import path from "node:path";
import { getClient } from "../client.js";

export function register(server: McpServer): void {
  server.tool(
    "create_branding",
    "Create a branding from a logo and an optional colour. An envelope with a branding shows them in its signing emails, on its signing page and in its audit log, in place of the PDFGate logo and colours. Pass the returned id as brandingId to create_envelope, or mark the branding as the default so that every envelope created without a brandingId uses it.",
    {
      name: z.string().max(100).describe("Name of the branding, up to 100 characters"),
      logoPath: z
        .string()
        .describe(
          "Absolute local path to the logo image, a .png/.jpg file of 200 KB or less. Its width and its height can be up to 2000 pixels each"
        ),
      primaryColor: z
        .string()
        .optional()
        .describe("Colour of the buttons and links, as a hex value such as #0055d4. It must be dark enough for white text"),
      isDefault: z
        .boolean()
        .optional()
        .describe("Makes this the default branding of the account, in place of the previous one"),
      metadata: z.record(z.unknown()).optional().describe("Custom metadata to attach"),
    },
    async ({ name, logoPath, primaryColor, isDefault, metadata }) => {
      try {
        const logo = { name: path.basename(logoPath), data: readFileSync(logoPath) };
        const result = await getClient().createBranding({ name, logo, primaryColor, isDefault, metadata });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }], isError: true };
      }
    }
  );
}
