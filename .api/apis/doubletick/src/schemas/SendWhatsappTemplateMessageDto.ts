import SendTemplateMessageContentDto from './SendTemplateMessageContentDto.js';

const SendWhatsappTemplateMessageDto = {
  "type": "object",
  "properties": {
    "from": {
      "type": "string",
      "description": "The phone number from which the message is sent, with the country code",
      "minLength": 10,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "+919999999999"
      ]
    },
    "to": {
      "type": "string",
      "description": "The phone number to which the message is sent (with country code). Omit when sending to a group using groupId.",
      "minLength": 10,
      "maxLength": 15,
      "format": "phone",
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
    "messageId": {
      "type": "string",
      "description": "Message ID (UUID v4) to be used for the message. If not provided, a random UUID v4 will be generated",
      "minLength": 36,
      "maxLength": 36,
      "examples": [
        "uuid-v4"
      ]
    },
    "content": SendTemplateMessageContentDto,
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
  "title": "SendWhatsappTemplateMessageDto",
  "x-readme-ref-name": "SendWhatsappTemplateMessageDto"
} as const;
export default SendWhatsappTemplateMessageDto
