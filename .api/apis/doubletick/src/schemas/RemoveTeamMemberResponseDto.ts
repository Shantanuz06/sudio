const RemoveTeamMemberResponseDto = {
  "type": "object",
  "properties": {
    "success": {
      "type": "boolean",
      "description": "Indicates whether the operation was successful"
    }
  },
  "required": [
    "success"
  ],
  "title": "RemoveTeamMemberResponseDto",
  "x-readme-ref-name": "RemoveTeamMemberResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default RemoveTeamMemberResponseDto
