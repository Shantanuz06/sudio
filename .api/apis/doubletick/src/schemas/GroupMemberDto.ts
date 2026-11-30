const GroupMemberDto = {
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "The name of the member",
      "examples": [
        "Name"
      ]
    },
    "phone": {
      "type": "string",
      "description": "The phone number of the member",
      "examples": [
        "919999999999"
      ]
    }
  },
  "required": [
    "phone"
  ],
  "title": "GroupMemberDto",
  "x-readme-ref-name": "GroupMemberDto"
} as const;
export default GroupMemberDto
