const GetVoiceNoteTranscript = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "messageId": {
            "type": "string",
            "format": "uuid",
            "examples": [
              "beda0d13-f8df-492a-b446-3a7059f86595"
            ],
            "description": "DoubleTick's id of the voice note message: `dtMessageId` from the inbound message webhook, or `messageId` from the send message response or the message status webhooks."
          }
        },
        "required": [
          "messageId"
        ]
      }
    ]
  },
  "response": {
    "202": {
      "type": "object",
      "properties": {
        "success": {
          "type": "boolean",
          "examples": [
            false
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "The transcript is being generated. Please retry after a few seconds."
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "429": {
      "type": "object",
      "properties": {
        "status": {
          "type": "number",
          "examples": [
            429
          ]
        },
        "reason": {
          "type": "string",
          "examples": [
            "RATE_LIMIT_EXCEEDED"
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Too many requests, please try again later."
          ]
        },
        "extraData": {
          "type": "object",
          "properties": {
            "retryAfter": {
              "type": "number"
            },
            "limitType": {
              "type": "string",
              "examples": [
                "voice-note-transcript-public"
              ]
            },
            "resetAt": {
              "type": "number"
            }
          }
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default GetVoiceNoteTranscript
