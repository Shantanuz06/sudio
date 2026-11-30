const CreatePublicNoteDto = {
  "type": "object",
  "properties": {
    "note": {
      "type": "string",
      "description": "Text content of the note",
      "examples": [
        "Spoke with customer, follow-up demo scheduled for tomorrow."
      ]
    },
    "groupId": {
      "type": "string",
      "description": "The groupId of the WA Group. Use this instead of `to`/`from` when creating a note for a group chat.",
      "examples": [
        "grp_AbCdEf1234"
      ]
    },
    "from": {
      "type": "string",
      "description": "The WABA phone number with country code. Required when not using groupId.",
      "minLength": 10,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "+919999999999"
      ]
    },
    "to": {
      "type": "string",
      "description": "The customer phone number with country code. Required when not using groupId.",
      "minLength": 10,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "+919999999999"
      ]
    },
    "entities": {
      "type": "array",
      "description": "Optional entities (e.g., users) mentioned in the note that should receive notifications",
      "items": {
        "type": "object",
        "properties": {
          "type": {
            "type": "string",
            "description": "Type of the entity",
            "examples": [
              "USER"
            ]
          },
          "id": {
            "type": "string",
            "description": "Unique identifier of the entity",
            "examples": [
              "user_mitul00000"
            ]
          }
        }
      }
    }
  },
  "required": [
    "note"
  ],
  "title": "CreatePublicNoteDto",
  "x-readme-ref-name": "CreatePublicNoteDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default CreatePublicNoteDto
