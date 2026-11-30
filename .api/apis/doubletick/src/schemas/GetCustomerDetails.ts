const GetCustomerDetails = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "phoneNumber": {
            "type": "string",
            "examples": [
              "917838849957"
            ]
          },
          "wabaNumber": {
            "type": "string",
            "examples": [
              "917838849957"
            ],
            "description": "WhatsApp Business Account number. When provided, the response will include tags associated with the customer for this WABA."
          },
          "customerId": {
            "type": "string",
            "examples": [
              "customer_xxxxxxxxxx"
            ]
          },
          "channelType": {
            "type": "string",
            "enum": [
              "WHATSAPP",
              "INSTAGRAM"
            ],
            "examples": [
              "INSTAGRAM"
            ],
            "description": "`INSTAGRAM` for an Instagram customer. Left out, the customer is on WhatsApp."
          },
          "customerHandle": {
            "type": "string",
            "examples": [
              "jane.doe"
            ],
            "description": "With `channelType` `INSTAGRAM`: the customer's Instagram username, without the `@`."
          },
          "channelHandle": {
            "type": "string",
            "examples": [
              "acme.store"
            ],
            "description": "With `channelType` `INSTAGRAM`: your connected Instagram account's username, without the `@`."
          }
        }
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
          "type": "array",
          "items": {
            "type": "string",
            "examples": [
              "phoneNumber must be a string"
            ]
          }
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
        "message": {
          "type": "string",
          "examples": [
            "NotFound"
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
export default GetCustomerDetails
