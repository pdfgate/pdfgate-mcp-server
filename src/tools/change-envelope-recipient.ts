import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";

export function register(server: McpServer): void {
  server.tool(
    "change_envelope_recipient",
    "Replace an envelope recipient who has not signed with another recipient. The envelope must be in 'created' or 'in_progress' status, and a recipient who has signed a document cannot be changed on that document. The new recipient is an existing recipient and must be different from the one being replaced; create a new person with create_recipient first. The new recipient keeps the role, fields and signing order of the previous one. Without documentIds the change applies to every document of the envelope that the recipient has not signed; the change applies to all of the documents or to none. An embedded recipient stays embedded and embed links created before the change stop working, so always create a new one with create_embed_link and the recipientId of the new recipient. Each changed document triggers the envelope.recipient.changed webhook event.",
    {
      envelopeId: z.string().describe("The envelope ID"),
      recipientId: z
        .string()
        .describe("ID of the recipient to replace, as returned in the envelope's recipients"),
      documentIds: z
        .array(z.string())
        .min(1)
        .optional()
        .describe(
          "The sourceDocumentId of each envelope document to change the recipient on. When omitted, every document the recipient has not signed is changed"
        ),
      newRecipientId: z
        .string()
        .describe("ID of the recipient who takes the place. Must be different from recipientId"),
    },
    async ({ envelopeId, recipientId, documentIds, newRecipientId }) => {
      try {
        const result = await getClient().changeEnvelopeRecipient({
          id: envelopeId,
          recipientId,
          ...(documentIds ? { documentIds } : {}),
          newRecipientId,
        });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }], isError: true };
      }
    }
  );
}
