const AssignTeamMemberToCustomer = {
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
            "Team member +1234567890 does not have access to WhatsApp API Number +9876543210"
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
            "wabaNumber not found"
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
        },
        "error": {
          "type": "string",
          "examples": [
            "Unprocessable Entity"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default AssignTeamMemberToCustomer
