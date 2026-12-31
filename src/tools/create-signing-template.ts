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
    "create_signing_template",
    "Create a signing template from one or more stored PDFGate documents with fillable fields. A signing template is sent for signing more than once: create it once, then create an envelope from it for each set of recipients with the create_signing_template_envelope tool. The template gets its own copy of each source document. The roles of a template document come from the role of its fields, and a document whose fields have no role gets one role named Recipient 1. The result lists each document with its documentId, its roles and the fields of each role.",
    {
      name: z.string().describe("Name of the signing template"),
      documents: z.array(templateDocumentSchema).min(1).describe("Documents to copy into the signing template"),
      metadata: z.record(z.unknown()).optional().describe("Custom metadata to attach"),
    },
    async ({ name, documents, metadata }) => {
      try {
        const result = await getClient().createSigningTemplate({ name, documents, metadata });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }], isError: true };
      }
    }
  );
}
