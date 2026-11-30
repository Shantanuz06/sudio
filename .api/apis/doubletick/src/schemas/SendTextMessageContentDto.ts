const SendTextMessageContentDto = {
  "description": "Text message to be sent",
  "type": "object",
  "required": [
    "text"
  ],
  "title": "SendTextMessageContentDto",
  "x-readme-ref-name": "SendTextMessageContentDto",
  "properties": {
    "text": {
      "type": "string",
      "description": "The text message to be sent",
      "examples": [
        "Hello, world!"
      ]
    }
  }
} as const;
export default SendTextMessageContentDto
