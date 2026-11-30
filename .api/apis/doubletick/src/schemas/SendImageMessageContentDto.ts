const SendImageMessageContentDto = {
  "description": "Image message to be sent",
  "type": "object",
  "required": [
    "mediaUrl"
  ],
  "title": "SendImageMessageContentDto",
  "x-readme-ref-name": "SendImageMessageContentDto",
  "properties": {
    "mediaUrl": {
      "type": "string",
      "description": "URL of the media to be sent",
      "minLength": 1,
      "maxLength": 2048,
      "examples": [
        "https://example.com/image.jpg"
      ]
    },
    "caption": {
      "type": "string",
      "description": "Caption for the media",
      "minLength": 1,
      "maxLength": 3000,
      "examples": [
        "This is a caption"
      ]
    }
  }
} as const;
export default SendImageMessageContentDto
