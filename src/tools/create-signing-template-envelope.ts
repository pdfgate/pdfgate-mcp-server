import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";
import { recipientSchema, viewerSchema } from "./create-envelope.js";

const templateRecipientSchema = recipientSchema.extend({
  role: z.string().describe("The role of the template document that this recipient takes"),
});

const templateEnvelopeDocumentSchema = z.object({
  documentId: z
    .string()
    .describe("The documentId of the document in the signing template, as returned by get_signing_template"),
  name: z
    .string()
    .optional()
    .describe("Display name for this document in the envelope. Defaults to its name in the template"),
  recipients: z
    .array(templateRecipientSchema)
    .min(1)
    .describe("One recipient for each role of the template document"),
});

export function register(server: McpServer): void {
  server.tool(
    "create_signing_template_envelope",
    "Create a signing envelope from a signing template. The parameters are the ones of the create_envelope tool with one difference: a document is named with the documentId it has in the template, in place of a sourceDocumentId. Include every document of the template, each one once. Every recipient needs a role of that document, and every role needs exactly one recipient; read the documents and the roles with the get_signing_template tool. The envelope gets its own copy of every document, is created in the created status and is not sent: call send_envelope to send it. The result carries template, with the ID of the template and the version it had when the envelope was created.",
    {
      signingTemplateId: z.string().describe("The signing template ID"),
      documents: z
        .array(templateEnvelopeDocumentSchema)
        .min(1)
        .describe("Every document of the signing template, each one once"),
      requesterName: z.string().describe("Name of the user or system creating the envelope"),
      metadata: z.record(z.unknown()).optional().describe("Custom metadata to attach"),
      expiresInDays: z
        .number()
        .int()
        .min(1)
        .max(90)
        .optional()
        .describe(
          "Days until the envelope and its signing links expire, counted from creation. " +
            "Defaults to the account's envelope expiration setting."
        ),
      brandingId: z
        .string()
        .nullable()
        .optional()
        .describe(
          "ID of the branding shown in the signing emails, on the signing page and in the audit log. " +
            "When omitted, the default branding of the account is used. Pass null to use no branding."
        ),
      requestSubject: z
        .string()
        .max(200)
        .optional()
        .describe(
          "Subject of the signature request email, on one line. The placeholders {{documentName}}, " +
            "{{recipientName}} and {{requesterName}} are replaced when the email is sent; any other placeholder is refused."
        ),
      requestNote: z
        .string()
        .max(2000)
        .optional()
        .describe(
          "Message of the signature request email, as plain text. Line breaks are kept and the same " +
            "placeholders as in requestSubject can be used. It replaces the default text of the email."
        ),
      viewers: z
        .array(viewerSchema)
        .max(10)
        .optional()
        .describe(
          "People who do not sign. Each viewer gets an email when a document of the envelope is completed, " +
            "with a link to the signed documents and their audit logs. Viewers cannot be changed after the envelope is created."
        ),
    },
    async ({
      signingTemplateId,
      documents,
      requesterName,
      metadata,
      expiresInDays,
      brandingId,
      requestSubject,
      requestNote,
      viewers,
    }) => {
      try {
        const result = await getClient().createSigningTemplateEnvelope({
          id: signingTemplateId,
          documents,
          requesterName,
          metadata,
          expiresInDays,
          brandingId,
          requestSubject,
          requestNote,
          viewers,
        });
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }], isError: true };
      }
    }
  );
}
