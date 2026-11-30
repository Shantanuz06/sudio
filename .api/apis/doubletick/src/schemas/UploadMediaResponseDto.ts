const UploadMediaResponseDto = {
  "type": "object",
  "properties": {
    "mediaUrl": {
      "type": "string",
      "description": "Media URL"
    },
    "expiresIn": {
      "type": "integer",
      "description": "Media URL expiration time in seconds"
    }
  },
  "required": [
    "mediaUrl",
    "expiresIn"
  ],
  "title": "UploadMediaResponseDto",
  "x-readme-ref-name": "UploadMediaResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default UploadMediaResponseDto
