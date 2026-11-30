import SendTemplateMessageContentDto from './SendTemplateMessageContentDto.js';

const SendWhatsAppBroadcastRequestDto = {
  "type": "object",
  "properties": {
    "groupName": {
      "type": "string",
      "description": "The name of the WhatsApp group to send the message to",
      "examples": [
        "Test Group"
      ]
    },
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
    "content": SendTemplateMessageContentDto
  },
  "required": [
    "groupName"
  ],
  "title": "SendWhatsAppBroadcastRequestDto",
  "x-readme-ref-name": "SendWhatsAppBroadcastRequestDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default SendWhatsAppBroadcastRequestDto
