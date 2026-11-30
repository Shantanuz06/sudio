const CustomerAssignTagsCustomFields = {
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
    "422": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "examples": [
            "CUSTOM_FIELD_VALUE_NOT_AN_OPTION"
          ]
        },
        "message": {
          "type": "string",
          "description": "Names each rejected field and value, separated by `; `.",
          "examples": [
            "Language: \"Klingon\" is not an option of this field"
          ]
        },
        "handled": {
          "type": "boolean",
          "examples": [
            true
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default CustomerAssignTagsCustomFields
