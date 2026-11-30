const RevokeCallLicense = {
  "response": {
    "403": {
      "type": "object",
      "properties": {
        "reason": {
          "type": "string",
          "examples": [
            "FORBIDDEN"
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
                "call-license-revoke"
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
export default RevokeCallLicense
