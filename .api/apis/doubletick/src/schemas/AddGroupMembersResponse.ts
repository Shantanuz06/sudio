import GroupMemberDto from './GroupMemberDto.js';

const AddGroupMembersResponse = {
  "type": "object",
  "properties": {
    "invalidMembers": {
      "type": "array",
      "description": "List of members that could not be added",
      "items": GroupMemberDto
    },
    "createdMembers": {
      "type": "array",
      "description": "List of members that were successfully added",
      "items": {
        "type": "string",
        "examples": [
          "919999999999",
          "919999999998"
        ]
      }
    },
    "membersAlreadyPresent": {
      "type": "array",
      "description": "List of phone numbers of members that were already in the group",
      "items": {
        "type": "string",
        "examples": [
          "919999999999",
          "919999999998"
        ]
      }
    },
    "groupId": {
      "type": "string",
      "description": "The ID of the group that members were added to",
      "examples": [
        "group_inpkqRL8G2"
      ]
    }
  },
  "required": [
    "invalidMembers",
    "createdMembers",
    "membersAlreadyPresent",
    "groupId"
  ],
  "title": "AddGroupMembersResponse",
  "x-readme-ref-name": "AddGroupMembersResponse",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default AddGroupMembersResponse
