import SendTemplateMessageContentTemplateDataDto from './SendTemplateMessageContentTemplateDataDto.js';

const SendTemplateMessageContentDto = {
  "description": "Template message to be sent",
  "type": "object",
  "required": [
    "templateName",
    "language"
  ],
  "title": "SendTemplateMessageContentDto",
  "x-readme-ref-name": "SendTemplateMessageContentDto",
  "properties": {
    "templateName": {
      "type": "string",
      "description": "Template name",
      "examples": [
        "template_name"
      ]
    },
    "language": {
      "type": "string",
      "description": "Template language",
      "default": "en",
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
    "templateData": SendTemplateMessageContentTemplateDataDto
  }
} as const;
export default SendTemplateMessageContentDto
