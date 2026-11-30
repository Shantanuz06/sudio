const GetTeamResponseDto = {
  "type": "object",
  "properties": {
    "data": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "ID of the Team member"
          },
          "name": {
            "type": "string",
            "description": "Name of the Team member"
          },
          "phone": {
            "type": "string",
            "description": "Phone number of the Team member"
          },
          "email": {
            "type": "string",
            "description": "Email of the Team member"
          },
          "joinDate": {
            "type": "string",
            "format": "date-time",
            "description": "Date when Team member joined"
          },
          "reportingManager": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "description": "ID of the Reporting Manager"
                },
                "name": {
                  "type": "string",
                  "description": "Name of the Reporting Manager"
                },
                "phone": {
                  "type": "string",
                  "description": "Phone number of the Reporting Manager"
                },
                "email": {
                  "type": "string",
                  "description": "Email of the Reporting Manager"
                },
                "joinDate": {
                  "type": "string",
                  "format": "date-time",
                  "description": "Date when Reporting Manager joined"
                }
              }
            }
          },
          "orgRoleName": {
            "type": "string",
            "description": "Name of the Organization Role"
          },
          "orgRoleId": {
            "type": "string",
            "description": "ID of the Organization Role"
          },
          "isOrganizationOwner": {
            "type": "boolean",
            "description": "Indicates whether the Team member is the owner of the Organization"
          }
        }
      }
    }
  },
  "title": "GetTeamResponseDto",
  "x-readme-ref-name": "GetTeamResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default GetTeamResponseDto
