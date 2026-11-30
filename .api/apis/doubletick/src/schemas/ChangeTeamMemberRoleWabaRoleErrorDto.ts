const ChangeTeamMemberRoleWabaRoleErrorDto = {
  "type": "object",
  "required": [
    "wabaNumber",
    "error"
  ],
  "title": "ChangeTeamMemberRoleWabaRoleErrorDto",
  "x-readme-ref-name": "ChangeTeamMemberRoleWabaRoleErrorDto",
  "properties": {
    "wabaNumber": {
      "type": "string",
      "description": "WABA number of the entry that failed validation",
      "examples": [
        "911111111111"
      ]
    },
    "error": {
      "type": "string",
      "description": "Why the entry was not applied",
      "examples": [
        "Role not found"
      ]
    }
  }
} as const;
export default ChangeTeamMemberRoleWabaRoleErrorDto
