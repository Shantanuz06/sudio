import SendWhatsappOrderStatusContentDto from './SendWhatsappOrderStatusContentDto.js';

const SendWhatsappOrderStatusMessageDto = {
  "type": "object",
  "properties": {
    "to": {
      "type": "string",
      "description": "The phone number to which the message is sent, with the country code.",
      "minLength": 10,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "9199999999"
      ]
    },
    "from": {
      "type": "string",
      "description": "The WABA phone number the message is sent from, with the country code.",
      "minLength": 10,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "9199999999"
      ]
    },
    "messageId": {
      "type": "string",
      "description": "Message ID (UUID v4). Generated if not provided.",
      "minLength": 36,
      "maxLength": 36,
      "examples": [
        "uuid-v4"
      ]
    },
    "content": SendWhatsappOrderStatusContentDto
  },
  "required": [
    "content"
  ],
  "title": "SendWhatsappOrderStatusMessageDto",
  "x-readme-ref-name": "SendWhatsappOrderStatusMessageDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default SendWhatsappOrderStatusMessageDto
