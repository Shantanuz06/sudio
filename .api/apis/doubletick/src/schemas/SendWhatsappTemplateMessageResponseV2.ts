const SendWhatsappTemplateMessageResponseV2 = {
  "type": "object",
  "properties": {
    "messages": {
      "type": "array",
      "description": "Per-message result",
      "items": {
        "type": "object",
        "properties": {
          "status": {
            "type": "string",
            "enum": [
              "SENT",
              "FAILED",
              "ENQUEUED"
            ],
            "description": "Status of the message\n\n`SENT` `FAILED` `ENQUEUED`"
          },
          "recipient": {
            "type": "string",
            "description": "Recipient phone number"
          },
          "messageId": {
            "type": "string",
            "description": "Message ID"
          },
          "errorMessage": {
            "type": "string",
            "description": "Error (when FAILED)"
          }
        }
      }
    }
  },
  "title": "SendWhatsappTemplateMessageResponseV2",
  "x-readme-ref-name": "SendWhatsappTemplateMessageResponseV2",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default SendWhatsappTemplateMessageResponseV2
