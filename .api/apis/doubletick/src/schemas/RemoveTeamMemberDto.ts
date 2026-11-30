const RemoveTeamMemberDto = {
  "type": "object",
  "properties": {
    "memberPhoneNumber": {
      "type": "string",
      "description": "Phone number of the team member"
    }
  },
  "required": [
    "memberPhoneNumber"
  ],
  "title": "RemoveTeamMemberDto",
  "x-readme-ref-name": "RemoveTeamMemberDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default RemoveTeamMemberDto
