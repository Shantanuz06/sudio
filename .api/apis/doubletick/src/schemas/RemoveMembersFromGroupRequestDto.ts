const RemoveMembersFromGroupRequestDto = {
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string",
      "description": "The ID of the group to remove members from",
      "examples": [
        "group_xyz"
      ]
    },
    "phoneNumbers": {
      "type": "array",
      "description": "List of phone numbers to remove from the group",
      "items": {
        "type": "string",
        "examples": [
          "919999999999"
        ]
      },
      "minItems": 1
    }
  },
  "required": [
    "groupId",
    "phoneNumbers"
  ],
  "title": "RemoveMembersFromGroupRequestDto",
  "x-readme-ref-name": "RemoveMembersFromGroupRequestDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default RemoveMembersFromGroupRequestDto
