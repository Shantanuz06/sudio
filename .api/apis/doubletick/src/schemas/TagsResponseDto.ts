import TagsResponseErrorDto from './TagsResponseErrorDto.js';

const TagsResponseDto = {
  "description": "tags response",
  "type": "object",
  "required": [
    "added",
    "errored"
  ],
  "title": "TagsResponseDto",
  "x-readme-ref-name": "TagsResponseDto",
  "properties": {
    "added": {
      "description": "Array of tags added",
      "type": "array",
      "items": {
        "type": "string",
        "examples": [
          "tag name"
        ]
      }
    },
    "errored": {
      "description": "Array of tags errored",
      "type": "array",
      "items": TagsResponseErrorDto
    }
  }
} as const;
export default TagsResponseDto
