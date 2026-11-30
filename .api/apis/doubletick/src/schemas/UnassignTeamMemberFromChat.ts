const UnassignTeamMemberFromChat = {
  "response": {
    "201": {
      "type": "object",
      "properties": {
        "success": {
          "type": "boolean",
          "examples": [
            "true"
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
              "Either customerPhoneNumber or groupId must be provided"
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
        "message": {
          "type": "string",
          "examples": [
            "User is not a member of the team"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default UnassignTeamMemberFromChat
