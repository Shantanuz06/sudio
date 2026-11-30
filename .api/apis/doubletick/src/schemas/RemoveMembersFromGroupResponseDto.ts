const RemoveMembersFromGroupResponseDto = {
  "type": "object",
  "properties": {
    "success": {
      "type": "array",
      "description": "List of phone numbers successfully removed from the group",
      "items": {
        "type": "string",
        "examples": [
          "919999999999"
        ]
      }
    },
    "failed": {
      "type": "array",
      "description": "List of phone numbers that could not be removed",
      "items": {
        "type": "string",
        "examples": [
          "919999999999"
        ]
      }
    }
  },
  "required": [
    "success",
    "failed"
  ],
  "title": "RemoveMembersFromGroupResponseDto",
  "x-readme-ref-name": "RemoveMembersFromGroupResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default RemoveMembersFromGroupResponseDto
