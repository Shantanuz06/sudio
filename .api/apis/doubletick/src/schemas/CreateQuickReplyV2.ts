const CreateQuickReplyV2 = {
  "body": {
    "type": "object",
    "properties": {
      "shortcut": {
        "type": "string",
        "description": "Shortcut for quick reply",
        "examples": [
          "/welcome"
        ]
      },
      "accessTo": {
        "type": "string",
        "description": "Visibility scope",
        "examples": [
          "everyone"
        ]
      },
      "rawMessage": {
        "type": "object",
        "description": "Quick reply payload",
        "additionalProperties": true
      }
    },
    "required": [
      "shortcut",
      "rawMessage"
    ],
    "$schema": "http://json-schema.org/draft-04/schema#"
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
export default CreateQuickReplyV2
