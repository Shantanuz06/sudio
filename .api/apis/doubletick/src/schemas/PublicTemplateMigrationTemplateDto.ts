const PublicTemplateMigrationTemplateDto = {
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Template name",
      "maxLength": 512,
      "examples": [
        "order_update"
      ]
    },
    "language": {
      "type": "string",
      "description": "Template language code, as shown on the template",
      "maxLength": 20,
      "examples": [
        "en_US"
      ]
    }
  },
  "required": [
    "name",
    "language"
  ],
  "title": "PublicTemplateMigrationTemplateDto",
  "x-readme-ref-name": "PublicTemplateMigrationTemplateDto"
} as const;
export default PublicTemplateMigrationTemplateDto
