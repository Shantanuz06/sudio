const UpdatePublicNoteDto = {
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "description": "Unique identifier of the note to update",
      "examples": [
        "uuid-v4"
      ]
    },
    "note": {
      "type": "string",
      "description": "Updated text content of the note",
      "examples": [
        "Updated note content"
      ]
    }
  },
  "required": [
    "id",
    "note"
  ],
  "title": "UpdatePublicNoteDto",
  "x-readme-ref-name": "UpdatePublicNoteDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default UpdatePublicNoteDto
