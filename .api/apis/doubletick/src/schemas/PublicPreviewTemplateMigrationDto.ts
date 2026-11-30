const PublicPreviewTemplateMigrationDto = {
  "type": "object",
  "properties": {
    "sourceWabaNumber": {
      "type": "string",
      "format": "phone",
      "description": "WhatsApp number to copy approved templates from, with the country code",
      "examples": [
        "+919999999999"
      ]
    },
    "destinationWabaNumber": {
      "type": "string",
      "format": "phone",
      "description": "WhatsApp number to copy the templates to, with the country code. It must be on another WhatsApp Business Account of the same Meta business.",
      "examples": [
        "+918888888888"
      ]
    }
  },
  "required": [
    "sourceWabaNumber",
    "destinationWabaNumber"
  ],
  "title": "PublicPreviewTemplateMigrationDto",
  "x-readme-ref-name": "PublicPreviewTemplateMigrationDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PublicPreviewTemplateMigrationDto
