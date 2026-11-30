const PublicNoteResponseDto = {
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "description": "Unique identifier of the note",
      "examples": [
        "uuid-v4"
      ]
    },
    "note": {
      "type": "string",
      "description": "Text content of the note",
      "examples": [
        "Spoke with customer, follow-up demo scheduled for tomorrow."
      ]
    },
    "createdBy": {
      "type": "string",
      "description": "Name of the user who created the note",
      "examples": [
        "Mitul Varshney"
      ]
    },
    "updatedBy": {
      "type": "string",
      "description": "Name of the user who last updated the note",
      "examples": [
        "Mitul Varshney"
      ]
    },
    "dateCreated": {
      "type": "string",
      "format": "date-time",
      "description": "Timestamp when the note was created",
      "examples": [
        "2026-02-06T11:55:03.170Z"
      ]
    },
    "dateUpdated": {
      "type": "string",
      "format": "date-time",
      "description": "Timestamp when the note was last updated",
      "examples": [
        "2026-02-06T11:55:03.170Z"
      ]
    }
  },
  "title": "PublicNoteResponseDto",
  "x-readme-ref-name": "PublicNoteResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PublicNoteResponseDto
