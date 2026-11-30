import SetGroupAccessTeamMemberDto from './SetGroupAccessTeamMemberDto.js';

const SetGroupAccessRequestDto = {
  "type": "object",
  "properties": {
    "accessMode": {
      "type": "string",
      "enum": [
        "PUBLIC",
        "PRIVATE"
      ],
      "description": "PUBLIC: every team member can access the group. PRIVATE: only team members with an access level can access it.",
      "examples": [
        "PRIVATE"
      ]
    },
    "teamMembers": {
      "type": "array",
      "description": "Team members and their access levels. Used only when `accessMode` is PRIVATE; ignored for PUBLIC.",
      "items": SetGroupAccessTeamMemberDto
    }
  },
  "required": [
    "accessMode"
  ],
  "title": "SetGroupAccessRequestDto",
  "x-readme-ref-name": "SetGroupAccessRequestDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default SetGroupAccessRequestDto
