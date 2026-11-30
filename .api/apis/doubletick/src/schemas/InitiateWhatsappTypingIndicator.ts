const InitiateWhatsappTypingIndicator = {
  "body": {
    "type": "object",
    "required": [
      "wabaNumber",
      "customerNumber"
    ],
    "properties": {
      "wabaNumber": {
        "type": "string",
        "description": "WABA number the conversation belongs to"
      },
      "customerNumber": {
        "type": "string",
        "description": "The customer's WhatsApp number in E.164 format. Example: +15551230000"
      }
    },
    "$schema": "http://json-schema.org/draft-04/schema#"
  },
  "response": {
    "200": {
      "type": "object",
      "properties": {
        "success": {
          "type": "boolean"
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
export default InitiateWhatsappTypingIndicator
