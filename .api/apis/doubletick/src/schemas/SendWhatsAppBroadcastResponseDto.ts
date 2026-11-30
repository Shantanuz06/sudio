const SendWhatsAppBroadcastResponseDto = {
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "description": "The status of the sent message (SENT or FAILED)\n\n`SENT` `FAILED`",
      "enum": [
        "SENT",
        "FAILED"
      ],
      "examples": [
        "SENT"
      ]
    },
    "messageId": {
      "type": "string",
      "description": "The ID of the sent message",
      "examples": [
        "uuid-v4"
      ]
    },
    "errorMessage": {
      "type": "string",
      "description": "The error message in case of a failed message",
      "examples": [
        "Sample Error"
      ]
    }
  },
  "required": [
    "status",
    "messageId"
  ],
  "title": "SendWhatsAppBroadcastResponseDto",
  "x-readme-ref-name": "SendWhatsAppBroadcastResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default SendWhatsAppBroadcastResponseDto
