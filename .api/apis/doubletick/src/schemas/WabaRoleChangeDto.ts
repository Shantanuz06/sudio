const WabaRoleChangeDto = {
  "type": "object",
  "properties": {
    "wabaNumber": {
      "type": "string",
      "description": "WhatsApp Business Account number (with country code) to apply the role change to.",
      "examples": [
        "911111111111"
      ]
    },
    "roleId": {
      "type": "string",
      "description": "WABA role id as returned by Get All Roles. Provide exactly one of roleId or roleName.",
      "examples": [
        "3c4d5e6f-2345-4b6c-9d0e-1f2a3b4c5d6e"
      ]
    },
    "roleName": {
      "type": "string",
      "description": "WABA role name as returned by Get All Roles. Provide exactly one of roleId or roleName. Matched exactly (case-sensitive).",
      "examples": [
        "Agent"
      ]
    }
  },
  "required": [
    "wabaNumber"
  ],
  "title": "WabaRoleChangeDto",
  "x-readme-ref-name": "WabaRoleChangeDto"
} as const;
export default WabaRoleChangeDto
