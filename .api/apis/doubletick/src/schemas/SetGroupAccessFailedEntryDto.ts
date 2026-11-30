const SetGroupAccessFailedEntryDto = {
  "type": "object",
  "properties": {
    "phone": {
      "type": "string",
      "examples": [
        "+919876543212"
      ]
    },
    "reason": {
      "type": "string",
      "examples": [
        "Phone number does not belong to a team member of this org."
      ]
    }
  },
  "required": [
    "phone",
    "reason"
  ],
  "title": "SetGroupAccessFailedEntryDto",
  "x-readme-ref-name": "SetGroupAccessFailedEntryDto"
} as const;
export default SetGroupAccessFailedEntryDto
