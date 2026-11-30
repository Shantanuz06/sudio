const SendTemplateMessageContentDtoV2 = {
  "description": "Template content. Body placeholders: key-value pairs only.",
  "type": "object",
  "required": [
    "templateName",
    "language"
  ],
  "title": "SendTemplateMessageContentDtoV2",
  "x-readme-ref-name": "SendTemplateMessageContentDtoV2",
  "properties": {
    "templateName": {
      "type": "string",
      "examples": [
        "template_name"
      ]
    },
    "language": {
      "type": "string",
      "enum": [
        "en",
        "en_US",
        "en_GB",
        "pt_BR",
        "es",
        "id"
      ],
      "examples": [
        "en"
      ]
    },
    "templateData": "::convert::SendTemplateMessageContentTemplateDataDtoV2"
  }
} as const;
export default SendTemplateMessageContentDtoV2
