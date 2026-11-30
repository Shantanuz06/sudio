import GroupMemberDto from './GroupMemberDto.js';

const CreateGroupResponseDto = {
  "type": "object",
  "properties": {
    "groupData": {
      "type": "object",
      "properties": {
        "groupId": {
          "type": "string",
          "description": "The ID of the newly created group",
          "examples": [
            "group_CG0wH3AIQw"
          ]
        },
        "memberCount": {
          "type": "integer",
          "description": "The number of members in the group",
          "examples": [
            1
          ]
        },
        "groupChatName": {
          "type": "string",
          "description": "The name of the created group",
          "examples": [
            "Test Group"
          ]
        }
      },
      "required": [
        "groupId",
        "memberCount",
        "groupChatName"
      ]
    },
    "invalidMembers": {
      "type": "array",
      "description": "List of invalid members (if any)",
      "items": GroupMemberDto
    }
  },
  "required": [
    "groupData",
    "invalidMembers"
  ],
  "title": "CreateGroupResponseDto",
  "x-readme-ref-name": "CreateGroupResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default CreateGroupResponseDto
