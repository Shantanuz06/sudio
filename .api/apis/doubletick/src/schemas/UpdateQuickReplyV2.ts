const UpdateQuickReplyV2 = {
  "body": {
    "type": "object",
    "properties": {
      "shortcut": {
        "type": "string",
        "examples": [
          "/welcome-updated"
        ]
      },
      "accessTo": {
        "type": "string",
        "examples": [
          "everyone"
        ]
      },
      "rawMessage": {
        "type": "object",
        "additionalProperties": true
      }
    },
    "required": [
      "shortcut",
      "rawMessage"
    ],
    "$schema": "http://json-schema.org/draft-04/schema#"
  },
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "shortcut": {
            "type": "string",
            "examples": [
              "welcome"
            ]
          }
        },
        "required": [
          "shortcut"
        ]
      }
    ]
  },
  "response": {
    "429": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            429
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Too Many Requests: Rate Limit Exceeded"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Too Many Requests"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default UpdateQuickReplyV2
