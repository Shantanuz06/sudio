const GetChatWindowStatus = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "customerPhoneNumber": {
            "type": "string",
            "examples": [
              "+919999999999"
            ],
            "description": "The customer's phone number. Required for WhatsApp."
          },
          "wabaNumber": {
            "type": "string",
            "examples": [
              "+919999999998"
            ],
            "description": "The WhatsApp Business Account (WABA) number. Required for WhatsApp."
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
            "description": "With `channelType` `INSTAGRAM`: the customer's Instagram username, without the `@`. Required for Instagram."
          },
          "channelHandle": {
            "type": "string",
            "examples": [
              "acme.store"
            ],
            "description": "With `channelType` `INSTAGRAM`: your connected Instagram account's username, without the `@`. Required for Instagram."
          }
        }
      }
    ]
  },
  "response": {
    "200": {
      "type": "object",
      "properties": {
        "customerPhoneNumber": {
          "type": "string",
          "examples": [
            "+919999999999"
          ]
        },
        "wabaNumber": {
          "type": "string",
          "examples": [
            "+919999999998"
          ]
        },
        "isOpen": {
          "type": "boolean",
          "examples": [
            true
          ]
        },
        "channelType": {
          "type": "string",
          "description": "Instagram only",
          "examples": [
            "INSTAGRAM"
          ]
        },
        "customerHandle": {
          "type": "string",
          "description": "Instagram only",
          "examples": [
            "jane.doe"
          ]
        },
        "channelHandle": {
          "type": "string",
          "description": "Instagram only",
          "examples": [
            "acme.store"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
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
            "Error Text"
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
            "Unauthorized"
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
            "Chat or waba number not found"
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
    }
  }
} as const;
export default GetChatWindowStatus
