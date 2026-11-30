const SendTemplateMessageContentTemplateDataBodyDto = {
  "description": "Template body",
  "type": "object",
  "required": [
    "placeholders"
  ],
  "title": "SendTemplateMessageContentTemplateDataBodyDto",
  "x-readme-ref-name": "SendTemplateMessageContentTemplateDataBodyDto",
  "properties": {
    "placeholders": {
      "description": "Template body components",
      "type": "array",
      "examples": [
        "Body text"
      ],
      "items": {
        "type": "string",
        "examples": [
          "Saurav"
        ]
      }
    }
  }
} as const;
export default SendTemplateMessageContentTemplateDataBodyDto
