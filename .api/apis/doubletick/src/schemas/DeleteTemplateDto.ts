const DeleteTemplateDto = {
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Template Name",
      "examples": [
        "template_name"
      ]
    },
    "wabaPhoneNumber": {
      "type": "string",
      "description": "Waba Number",
      "examples": [
        "14155238886"
      ]
    }
  },
  "required": [
    "name",
    "wabaNumber"
  ],
  "title": "DeleteTemplateDto",
  "x-readme-ref-name": "DeleteTemplateDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default DeleteTemplateDto
