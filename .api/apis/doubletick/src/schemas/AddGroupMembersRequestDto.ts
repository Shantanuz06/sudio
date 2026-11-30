import GroupMemberDto from './GroupMemberDto.js';

const AddGroupMembersRequestDto = {
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string",
      "description": "The ID of the group to add members to",
      "examples": [
        "group_xyz"
      ]
    },
    "members": {
      "type": "array",
      "description": "List of members to add",
      "items": GroupMemberDto
    }
  },
  "required": [
    "groupId",
    "members"
  ],
  "title": "AddGroupMembersRequestDto",
  "x-readme-ref-name": "AddGroupMembersRequestDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default AddGroupMembersRequestDto
