import PublicTemplateMigrationTemplateDto from './PublicTemplateMigrationTemplateDto.js';

const PublicStartTemplateMigrationDto = {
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
    },
    "templates": {
      "type": "array",
      "items": PublicTemplateMigrationTemplateDto,
      "maxItems": 6000,
      "minItems": 1,
      "description": "Templates on the source number to copy, by name and language, for example the failed templates of a COMPLETE migration. Every eligible template is copied when omitted; after a FAILED migration, omit it, since templates already on the destination are skipped."
    }
  },
  "required": [
    "sourceWabaNumber",
    "destinationWabaNumber"
  ],
  "title": "PublicStartTemplateMigrationDto",
  "x-readme-ref-name": "PublicStartTemplateMigrationDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PublicStartTemplateMigrationDto
