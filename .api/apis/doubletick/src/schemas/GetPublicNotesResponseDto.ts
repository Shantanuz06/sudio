import PublicNoteResponseDto from './PublicNoteResponseDto.js';

const GetPublicNotesResponseDto = {
  "type": "object",
  "properties": {
    "notes": {
      "type": "array",
      "description": "List of notes",
      "items": PublicNoteResponseDto
    },
    "hasMore": {
      "type": "boolean",
      "description": "Indicates if there are more notes available after this page",
      "examples": [
        true
      ]
    },
    "lastNoteId": {
      "type": [
        "string",
        "null"
      ],
      "description": "Cursor: ID of the last note in the current page (use with lastNoteDate on the next request)",
      "examples": [
        "uuid-v4"
      ]
    },
    "lastNoteDate": {
      "type": [
        "string",
        "null"
      ],
      "format": "date-time",
      "description": "Cursor: timestamp of the last note in the current page (use with lastNoteId on the next request)",
      "examples": [
        "2026-01-28T10:23:45.123Z"
      ]
    },
    "totalCount": {
      "type": "number",
      "description": "Total number of notes for this chat and customer",
      "examples": [
        42
      ]
    }
  },
  "title": "GetPublicNotesResponseDto",
  "x-readme-ref-name": "GetPublicNotesResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default GetPublicNotesResponseDto
