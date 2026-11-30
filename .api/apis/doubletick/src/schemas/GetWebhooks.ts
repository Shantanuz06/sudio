const GetWebhooks = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "sortBy": {
            "type": "string",
            "description": "Sort by",
            "enum": [
              "name",
              "url",
              "createdBy",
              "integrationCount"
            ],
            "examples": [
              "name"
            ]
          },
          "sortDirection": {
            "type": "string",
            "description": "Sort direction",
            "enum": [
              "ASC",
              "DESC"
            ],
            "examples": [
              "DESC"
            ]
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
        },
        "error": {
          "type": "string",
          "examples": [
            "Unauthorized"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default GetWebhooks
