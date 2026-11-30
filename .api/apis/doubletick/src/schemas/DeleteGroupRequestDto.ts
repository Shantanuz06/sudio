const DeleteGroupRequestDto = {
  "type": "object",
  "properties": {
    "groupIds": {
      "type": "array",
      "description": "The IDs of the group to delete",
      "items": {
        "type": "string",
        "examples": [
          "group_xyz",
          "group_abc"
        ]
      },
      "minItems": 1,
      "uniqueItems": true,
      "examples": [
        "group_xyz",
        "group_abc"
      ]
    }
  },
  "required": [
    "groupIds"
  ],
  "title": "DeleteGroupRequestDto",
  "x-readme-ref-name": "DeleteGroupRequestDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default DeleteGroupRequestDto
