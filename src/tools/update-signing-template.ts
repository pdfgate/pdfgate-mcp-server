import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";

const templateDocumentSchema = z.object({
  sourceDocumentId: z
    .string()
    .describe("ID of a stored PDFGate document with fillable fields. The template gets its own copy of it"),
  name: z.string().describe("Name of the document inside the signing template and its envelopes"),
});

export function register(server: McpServer): void {
  server.tool(
    "update_signing_template",
    "Update a signing template. Only the fields you pass change, and at least one of name, metadata and documents is needed. metadata replaces the stored metadata as a whole. documents replaces every document of the template with new copies, and each new document gets a new documentId. Envelopes created before the update keep their own documents and their template version.",
    {
      signingTemplateId: z.string().describe("The signing template ID"),
      name: z.string().optional().describe("New name of the signing template"),
      metadata: z.record(z.unknown()).optional().describe("Custom metadata that replaces the stored metadata"),
      documents: z
        .array(templateDocumentSchema)
        .min(1)
        .optional()
        .describe("Documents that replace every document of the signing template"),
    },
    async ({ signingTemplateId, name, metadata, documents }) => {
      try {
        const result = await getClient().updateSigningTemplate({ id: signingTemplateId, name, metadata, documents });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }], isError: true };
      }
    }
  );
}
