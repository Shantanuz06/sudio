import InteractiveMediaCtaButtonContent from './InteractiveMediaCtaButtonContent.js';
import InteractiveMediaReplyButtonsContent from './InteractiveMediaReplyButtonsContent.js';

const SendWhatsappInteractiveMediaMessageDto = {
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
      "description": "Interactive media message to be sent",
      "oneOf": [
        InteractiveMediaReplyButtonsContent,
        InteractiveMediaCtaButtonContent
      ]
    }
  },
  "required": [
    "to",
    "from",
    "content"
  ],
  "title": "SendWhatsappInteractiveMediaMessageDto",
  "x-readme-ref-name": "SendWhatsappInteractiveMediaMessageDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default SendWhatsappInteractiveMediaMessageDto
