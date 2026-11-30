const SetGroupAccess = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "groupId": {
            "type": "string",
            "description": "The group ID"
          }
        },
        "required": [
          "groupId"
        ]
      }
    ]
  },
  "response": {
    "403": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            403
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "You don't have the required permissions to perform this action."
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Forbidden"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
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
export default SetGroupAccess
