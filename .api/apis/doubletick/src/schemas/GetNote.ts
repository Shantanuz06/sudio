const GetNote = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "examples": [
              "uuid-v4"
            ],
            "description": "Unique identifier of the note"
          }
        },
        "required": [
          "id"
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
        "message": {
          "type": "string",
          "examples": [
            "Note not found"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default GetNote
