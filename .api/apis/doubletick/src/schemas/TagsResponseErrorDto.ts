const TagsResponseErrorDto = {
  "type": "object",
  "required": [
    "tag",
    "error"
  ],
  "title": "TagsResponseErrorDto",
  "x-readme-ref-name": "TagsResponseErrorDto",
  "properties": {
    "tag": {
      "type": "string",
      "description": "tag name",
      "examples": [
        "tag name 2"
      ]
    },
    "error": {
      "type": "string",
      "description": "error message",
      "examples": [
        "error message"
      ]
    }
  }
} as const;
export default TagsResponseErrorDto
