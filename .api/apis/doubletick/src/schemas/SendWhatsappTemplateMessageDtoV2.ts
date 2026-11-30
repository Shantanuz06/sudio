const SendWhatsappTemplateMessageDtoV2 = {
  "type": "object",
  "properties": {
    "from": {
      "type": "string",
      "description": "WABA number (with country code). Required when not using groupId.",
      "minLength": 10,
      "maxLength": 15,
      "examples": [
        "+919999999999"
      ]
    },
    "to": {
      "type": "string",
      "description": "Recipient phone number with country code. Required when not using groupId.",
      "minLength": 10,
      "maxLength": 15,
      "examples": [
        "+919999999999"
      ]
    },
    "groupId": {
      "type": "string",
      "description": "The unique identifier of the WhatsApp group to send the message to. Mutually exclusive with \"to\".",
      "examples": [
        "grp_XYZ"
      ]
    },
    "content": "::convert::SendTemplateMessageContentDtoV2",
    "customData": {
      "type": "object",
      "description": "Arbitrary key-value pairs (string values only) stored against this message. Each entry is spread at the root level of outgoing webhooks: status update webhooks (sent / delivered / read / failed) and received-message webhooks when a customer replies to this template.",
      "additionalProperties": {
        "type": "string"
      }
    }
  },
  "required": [
    "content"
  ],
  "title": "SendWhatsappTemplateMessageDtoV2",
  "x-readme-ref-name": "SendWhatsappTemplateMessageDtoV2"
} as const;
export default SendWhatsappTemplateMessageDtoV2
