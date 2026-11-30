import ReportingManagerDetails from './ReportingManagerDetails.js';

const GetTeamMemberDetails = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "agentNumber": {
            "type": "string",
            "examples": [
              "919999999999"
            ],
            "description": "Phone number of the team member/agent to get details for"
          }
        },
        "required": [
          "agentNumber"
        ]
      }
    ]
  },
  "response": {
    "200": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "Unique identifier of the team member"
        },
        "name": {
          "type": "string",
          "description": "Name of the team member"
        },
        "phone": {
          "type": "string",
          "description": "Phone number of the team member"
        },
        "email": {
          "type": "string",
          "description": "Email address of the team member"
        },
        "joinDate": {
          "type": "string",
          "format": "date-time",
          "description": "Date when the team member joined"
        },
        "reportingManager": {
          "type": "array",
          "items": ReportingManagerDetails
        },
        "orgRoleName": {
          "type": "string",
          "description": "Name of the team member's role in the organization"
        },
        "orgRoleId": {
          "type": "string",
          "description": "ID of the team member's role in the organization"
        },
        "isOrganizationOwner": {
          "type": "boolean",
          "description": "Whether the team member is the owner of the organization"
        },
        "wabaRoles": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "wabaName": {
                "type": "string",
                "description": "Name of the WhatsApp Business Account"
              },
              "wabaNumber": {
                "type": "string",
                "description": "WhatsApp Business Account Number"
              },
              "roleName": {
                "type": "string",
                "description": "Name of the role assigned for this WABA"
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
            "agentNumber must be a valid phone number"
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
            "Team member not found"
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
            "Invalid phone number:"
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
export default GetTeamMemberDetails
