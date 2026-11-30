const GetPstnCallAiSummary = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "callId": {
            "type": "string",
            "examples": [
              "CALL-1790000000000-a1b2c3"
            ],
            "description": "ID of the call."
          }
        },
        "required": [
          "callId"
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
            "Summary is being generated. Please retry after a few seconds."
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
                "call-ai-summary"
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
export default GetPstnCallAiSummary
