import SetGroupAccessFailedEntryDto from './SetGroupAccessFailedEntryDto.js';

const SetGroupAccessResponseDto = {
  "type": "object",
  "properties": {
    "message": {
      "type": "string"
    },
    "succeeded": {
      "type": "array",
      "description": "Phone numbers of team members whose access was updated",
      "items": {
        "type": "string"
      }
    },
    "failed": {
      "type": "array",
      "description": "Team members whose access could not be updated, with the reason",
      "items": SetGroupAccessFailedEntryDto
    }
  },
  "required": [
    "message",
    "succeeded",
    "failed"
  ],
  "title": "SetGroupAccessResponseDto",
  "x-readme-ref-name": "SetGroupAccessResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default SetGroupAccessResponseDto
