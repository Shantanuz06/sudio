const GetChatMessages = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "wabaNumber": {
            "type": "string",
            "examples": [
              "11234567890"
            ],
            "description": "The WhatsApp Business Account (WABA) number"
          },
          "customerNumber": {
            "type": "string",
            "examples": [
              "911234567890"
            ],
            "description": "Customer's phone number"
          },
          "startDate": {
            "type": "string",
            "examples": [
              "01-01-2024"
            ],
            "description": "The start date for the chat messages (DD-MM-YYYY)"
          },
          "endDate": {
            "type": "string",
            "examples": [
              "31-12-2024"
            ],
            "description": "The end date for the chat messages (DD-MM-YYYY)"
          }
        },
        "required": [
          "wabaNumber",
          "customerNumber"
        ]
      }
    ]
  },
  "response": {
    "200": {
      "type": "object",
      "properties": {
        "success": {
          "type": "boolean",
          "examples": [
            true
          ]
        },
        "messages": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "messageId": {
                "type": "string",
                "examples": [
                  "1234567890"
                ]
              },
              "sender": {
                "type": "string",
                "examples": [
                  "19876543210"
                ]
              },
              "recipient": {
                "type": "string",
                "examples": [
                  "919876543210"
                ]
              },
              "message": {
                "type": "string",
                "examples": [
                  "Hello, how can I help you?"
                ]
              },
              "mediaUrl": {
                "type": "string",
                "examples": [
                  "https://example.com/media/abc.jpg"
                ]
              },
              "timestamp": {
                "type": "string",
                "format": "date-time",
                "examples": [
                  "2024-01-01T10:00:00Z"
                ]
              },
              "status": {
                "type": "string",
                "examples": [
                  "delivered"
                ]
              }
            }
          }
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
export default GetChatMessages
