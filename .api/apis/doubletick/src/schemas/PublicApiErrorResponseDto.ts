const PublicApiErrorResponseDto = {
  "type": "object",
  "properties": {
    "status": {
      "type": "number",
      "examples": [
        400
      ]
    },
    "reason": {
      "type": "string",
      "examples": [
        "BAD_REQUEST"
      ]
    },
    "message": {
      "type": "string"
    },
    "extraData": {
      "type": "object",
      "additionalProperties": true
    }
  },
  "title": "PublicApiErrorResponseDto",
  "x-readme-ref-name": "PublicApiErrorResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PublicApiErrorResponseDto
