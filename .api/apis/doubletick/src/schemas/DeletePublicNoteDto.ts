const DeletePublicNoteDto = {
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "description": "Unique identifier of the note to delete",
      "examples": [
        "uuid-v4"
      ]
    }
  },
  "required": [
    "id"
  ],
  "title": "DeletePublicNoteDto",
  "x-readme-ref-name": "DeletePublicNoteDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default DeletePublicNoteDto
