const OutgoingMessagesChannelText = {
  "body": {
    "type": "object",
    "required": [
      "channelType",
      "from",
      "to",
      "content"
    ],
    "properties": {
      "channelType": {
        "type": "string",
        "enum": [
          "INSTAGRAM"
        ],
        "description": "Channel to send the message on",
        "examples": [
          "INSTAGRAM"
        ]
      },
      "from": {
        "type": "string",
        "description": "Your connected Instagram account's username, without the @",
        "examples": [
          "acme.store"
        ]
      },
      "to": {
        "type": "string",
        "description": "The customer's Instagram username, without the @",
        "examples": [
          "jane.doe"
        ]
      },
      "content": {
        "type": "object",
        "required": [
          "text"
        ],
        "properties": {
          "text": {
            "type": "string",
            "description": "Message text. Cannot be blank.",
            "examples": [
              "Hi, your order has been shipped."
            ]
          }
        }
      }
    },
    "$schema": "http://json-schema.org/draft-04/schema#"
  },
  "response": {
    "200": {
      "type": "object",
      "properties": {
        "recipient": {
          "type": "string",
          "examples": [
            "jane.doe"
          ]
        },
        "status": {
          "type": "string",
          "enum": [
            "SENT"
          ],
          "examples": [
            "SENT"
          ],
          "description": "`SENT`"
        },
        "messageId": {
          "type": "string",
          "format": "uuid",
          "examples": [
            "3f1c2a9e-7b4d-4c1a-9e2f-8d6b5a4c3e21"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "400": {
      "type": "object",
      "properties": {
        "status": {
          "type": "number",
          "examples": [
            400
          ]
        },
        "reason": {
          "type": "string",
          "examples": [
            "BAD_REQUEST"
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Chat window is closed"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "401": {
      "type": "object",
      "properties": {
        "status": {
          "type": "number",
          "examples": [
            401
          ]
        },
        "reason": {
          "type": "string",
          "examples": [
            "UNAUTHORIZED"
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Invalid Public API key"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "404": {
      "type": "object",
      "properties": {
        "status": {
          "type": "number",
          "examples": [
            404
          ]
        },
        "reason": {
          "type": "string",
          "examples": [
            "NOT_FOUND"
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "No customer found for to: jane.doe"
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
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default OutgoingMessagesChannelText
