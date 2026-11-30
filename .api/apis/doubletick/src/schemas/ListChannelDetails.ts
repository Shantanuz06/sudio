const ListChannelDetails = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "wabaNumber": {
            "type": "array",
            "maxItems": 50,
            "items": {
              "type": "string"
            },
            "examples": [
              "17042493212"
            ],
            "description": "Filter to specific channels by WhatsApp number; repeat for several (`?wabaNumber=17042493212&wabaNumber=919999999999`, max 50)."
          }
        }
      }
    ]
  },
  "response": {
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
export default ListChannelDetails
