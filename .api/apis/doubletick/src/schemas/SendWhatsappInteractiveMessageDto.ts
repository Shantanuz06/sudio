import InteractiveCtaButtonContent from './InteractiveCtaButtonContent.js';
import InteractiveReplyButtonsContent from './InteractiveReplyButtonsContent.js';

const SendWhatsappInteractiveMessageDto = {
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
      "description": "The phone number to which the message is sent, with the country code",
      "minLength": 10,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "+919999999999"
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
    "content": {
      "description": "Text message to be sent",
      "oneOf": [
        InteractiveReplyButtonsContent,
        InteractiveCtaButtonContent
      ]
    }
  },
  "required": [
    "to",
    "from",
    "content"
  ],
  "title": "SendWhatsappInteractiveMessageDto",
  "x-readme-ref-name": "SendWhatsappInteractiveMessageDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default SendWhatsappInteractiveMessageDto
