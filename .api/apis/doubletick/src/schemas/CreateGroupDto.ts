import GroupMemberDto from './GroupMemberDto.js';

const CreateGroupDto = {
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "The name of the group",
      "examples": [
        "Test Group"
      ]
    },
    "members": {
      "type": "array",
      "description": "List of members in the group",
      "items": GroupMemberDto
    }
  },
  "required": [
    "name"
  ],
  "additionalProperties": false,
  "title": "CreateGroupDto",
  "x-readme-ref-name": "CreateGroupDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default CreateGroupDto
