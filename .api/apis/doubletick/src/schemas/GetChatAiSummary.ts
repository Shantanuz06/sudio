const GetChatAiSummary = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "wabaNumber": {
            "type": "string",
            "examples": [
              "919999999998"
            ],
            "description": "The WhatsApp Business Account (WABA) number the conversation belongs to. Digits only, no leading +."
          },
          "customerNumber": {
            "type": "string",
            "examples": [
              "15551230000"
            ],
            "description": "The customer's WhatsApp number, with country code. Digits only, no leading +."
          },
          "startDate": {
            "type": "string",
            "format": "date",
            "examples": [
              "2026-06-15"
            ],
            "description": "Inclusive start of the range (UTC, day granularity)."
          },
          "endDate": {
            "type": "string",
            "format": "date",
            "examples": [
              "2026-06-21"
            ],
            "description": "Inclusive end of the range (UTC). Must be on or after `startDate`, and at most 7 days from it."
          }
        },
        "required": [
          "wabaNumber",
          "customerNumber",
          "startDate",
          "endDate"
        ]
      }
    ]
  },
  "response": {
    "400": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            400
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "endDate must be on or after startDate and at most 7 days from it"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Bad Request"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "401": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            401
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Invalid public api key"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Unauthorized"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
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
            "The Chat Summary feature is not enabled for this organization"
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
    "404": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            404
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "No chat found for the given wabaNumber and customerNumber"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Not Found"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "422": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            422
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Insufficient AI credits"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Unprocessable Entity"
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
        "message": {
          "type": "string",
          "examples": [
            "Too many requests, please try again later."
          ]
        },
        "reason": {
          "type": "string",
          "examples": [
            "RATE_LIMIT_EXCEEDED"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default GetChatAiSummary
