import SendLocationMessageContentDto from './SendLocationMessageContentDto.js';

const SendWhatsappLocationMessageDto = {
  "type": "object",
  "properties": {
    "from": {
      "type": "string",
      "description": "The phone number from which the message is sent, with the country code.",
      "minLength": 10,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "+919999999999"
      ]
    },
    "to": {
      "type": "string",
      "description": "The phone number to which the message is sent, with the country code. Required when not using groupId.",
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
    "content": SendLocationMessageContentDto
  },
  "required": [
    "content"
  ],
  "title": "SendWhatsappLocationMessageDto",
  "x-readme-ref-name": "SendWhatsappLocationMessageDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default SendWhatsappLocationMessageDto
