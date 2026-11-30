const CheckRevertedOnTime = {
  "response": {
    "201": {
      "type": "object",
      "properties": {
        "agentName": {
          "type": "string",
          "examples": [
            "abc"
          ]
        },
        "agentPhoneNumber": {
          "type": "string",
          "examples": [
            "+919999999999"
          ]
        },
        "revertedOnTime": {
          "type": "boolean",
          "examples": [
            false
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
    }
  }
} as const;
export default CheckRevertedOnTime
