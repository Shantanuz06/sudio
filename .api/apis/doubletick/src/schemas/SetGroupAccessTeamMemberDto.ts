const SetGroupAccessTeamMemberDto = {
  "type": "object",
  "properties": {
    "phone": {
      "type": "string",
      "description": "Phone number on the team member's DoubleTick account, with country code",
      "examples": [
        "+919876543210"
      ]
    },
    "accessLevel": {
      "type": "string",
      "enum": [
        "FULL_ACCESS",
        "SEND_ONLY_ACCESS",
        "NO_ACCESS"
      ],
      "examples": [
        "FULL_ACCESS"
      ]
    }
  },
  "required": [
    "phone",
    "accessLevel"
  ],
  "title": "SetGroupAccessTeamMemberDto",
  "x-readme-ref-name": "SetGroupAccessTeamMemberDto"
} as const;
export default SetGroupAccessTeamMemberDto
