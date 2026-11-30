const ChangeTeamMemberRoleWabaRoleResponseDto = {
  "type": "object",
  "required": [
    "wabaNumber",
    "wabaName",
    "roleId",
    "roleName"
  ],
  "title": "ChangeTeamMemberRoleWabaRoleResponseDto",
  "x-readme-ref-name": "ChangeTeamMemberRoleWabaRoleResponseDto",
  "properties": {
    "wabaNumber": {
      "type": "string",
      "description": "WABA number the role change was applied to",
      "examples": [
        "911111111111"
      ]
    },
    "wabaName": {
      "type": [
        "string",
        "null"
      ],
      "description": "Display name of the WABA",
      "examples": [
        "Acme Support"
      ]
    },
    "roleId": {
      "type": "string",
      "description": "Resulting WABA role id",
      "examples": [
        "3c4d5e6f-2345-4b6c-9d0e-1f2a3b4c5d6e"
      ]
    },
    "roleName": {
      "type": "string",
      "description": "Resulting WABA role name",
      "examples": [
        "Agent"
      ]
    }
  }
} as const;
export default ChangeTeamMemberRoleWabaRoleResponseDto
