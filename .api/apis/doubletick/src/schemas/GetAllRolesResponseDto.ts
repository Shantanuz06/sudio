const GetAllRolesResponseDto = {
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "string"
      },
      "name": {
        "type": "string"
      },
      "description": {
        "type": "string"
      },
      "type": {
        "type": "string",
        "enum": [
          "ORG",
          "WHATSAPP"
        ],
        "description": "`ORG` `WHATSAPP`"
      },
      "permissions": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "description": {
              "type": "string"
            }
          }
        }
      },
      "isCustomRole": {
        "type": "boolean"
      },
      "dateCreated": {
        "type": "string",
        "format": "date-time"
      },
      "dateUpdated": {
        "type": "string",
        "format": "date-time"
      }
    },
    "required": [
      "roleId",
      "roleName",
      "description",
      "type",
      "permissions",
      "isCustomRole",
      "dateCreated",
      "dateUpdated"
    ]
  },
  "title": "GetAllRolesResponseDto",
  "x-readme-ref-name": "GetAllRolesResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default GetAllRolesResponseDto
