const LogoutTeamMemberDto = {
  "type": "object",
  "properties": {
    "userPhoneNumber": {
      "description": "Phone number of the User",
      "type": "string",
      "minLength": 7,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "919999999999"
      ]
    }
  },
  "required": [
    "userPhoneNumber"
  ],
  "title": "LogoutTeamMemberDto",
  "x-readme-ref-name": "LogoutTeamMemberDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default LogoutTeamMemberDto
