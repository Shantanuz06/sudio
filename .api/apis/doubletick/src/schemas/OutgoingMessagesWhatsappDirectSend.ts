const OutgoingMessagesWhatsappDirectSend = {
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
            "Bad Request"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Error Text"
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
            "Unauthorized"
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
        "code": {
          "type": "string",
          "examples": [
            "WABA_INTEGRATION_NOT_FOUND"
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "No connected WhatsApp channel found for 919999999999"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "412": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            412
          ]
        },
        "code": {
          "type": "string",
          "examples": [
            "WABA_INTEGRATION_NOT_CONNECTED"
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "WABA integration not connected: +919999999999"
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
        "code": {
          "type": "string",
          "examples": [
            "DIRECT_SEND_NOT_ELIGIBLE"
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Direct Send is not provisioned for this WhatsApp channel"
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
export default OutgoingMessagesWhatsappDirectSend
