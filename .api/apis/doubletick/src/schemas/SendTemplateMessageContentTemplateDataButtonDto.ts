const SendTemplateMessageContentTemplateDataButtonDto = {
  "type": "object",
  "required": [
    "type"
  ],
  "title": "SendTemplateMessageContentTemplateDataButtonDto",
  "x-readme-ref-name": "SendTemplateMessageContentTemplateDataButtonDto",
  "properties": {
    "type": {
      "type": "string",
      "description": "Template button type",
      "enum": [
        "URL"
      ],
      "examples": [
        "URL"
      ]
    },
    "parameter": {
      "type": "string",
      "description": "Template button text (Required only when the URL is dynamic)",
      "examples": [
        "Button text"
      ]
    }
  }
} as const;
export default SendTemplateMessageContentTemplateDataButtonDto
