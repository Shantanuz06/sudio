const PublicTemplateMigrationFailedTemplateDto = {
  "type": "object",
  "properties": {
    "sourceRemoteId": {
      "type": "string",
      "examples": [
        "1234567890123456"
      ]
    },
    "name": {
      "type": [
        "string",
        "null"
      ],
      "examples": [
        "order_update"
      ]
    },
    "language": {
      "type": [
        "string",
        "null"
      ],
      "examples": [
        "en"
      ]
    },
    "reason": {
      "type": [
        "string",
        "null"
      ],
      "examples": [
        "Message template language is being deleted: New English content can't be added while the existing English content is being deleted. Try again in 17 days or consider creating a new message template."
      ]
    }
  },
  "required": [
    "sourceRemoteId",
    "name",
    "language",
    "reason"
  ],
  "title": "PublicTemplateMigrationFailedTemplateDto",
  "x-readme-ref-name": "PublicTemplateMigrationFailedTemplateDto"
} as const;
export default PublicTemplateMigrationFailedTemplateDto
