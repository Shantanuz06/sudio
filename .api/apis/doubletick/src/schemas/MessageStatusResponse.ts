const MessageStatusResponse = {
  "type": "object",
  "properties": {
    "messageId": {
      "type": "string",
      "format": "uuid",
      "examples": [
        "c2973bf3-5f7a-4f30-a927-57cfb0c66ad3"
      ]
    },
    "sentAt": {
      "type": [
        "string",
        "null"
      ],
      "format": "date-time",
      "description": "Each timestamp stays `null` until the matching WhatsApp status webhook lands, so an all-null response means the message was accepted but not acknowledged yet.",
      "examples": [
        "2026-09-02T09:14:22.104Z"
      ]
    },
    "deliveredAt": {
      "type": [
        "string",
        "null"
      ],
      "format": "date-time",
      "examples": [
        "2026-09-02T09:14:25.910Z"
      ]
    },
    "readAt": {
      "type": [
        "string",
        "null"
      ],
      "format": "date-time",
      "examples": [
        "2026-09-02T09:14:31.482Z"
      ]
    },
    "repliedAt": {
      "type": [
        "string",
        "null"
      ],
      "format": "date-time",
      "description": "When the customer replied to this message, if they did."
    },
    "failedAt": {
      "type": [
        "string",
        "null"
      ],
      "format": "date-time"
    },
    "failedReason": {
      "type": "string",
      "description": "Present only when the message failed.",
      "examples": [
        "Message failed to send because more than 24 hours have passed since the customer last replied to this number."
      ]
    },
    "errorCode": {
      "type": "string",
      "description": "WhatsApp error code, present only when the message failed.",
      "examples": [
        "131047"
      ]
    }
  },
  "title": "messageStatusResponse",
  "x-readme-ref-name": "messageStatusResponse",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default MessageStatusResponse
