const SendWhatsappTemplateMessagesDtoV2 = {
  "type": "object",
  "properties": {
    "messages": {
      "description": "Array of template messages. Each requires to, from, content.templateName, content.language, content.templateData",
      "type": "array",
      "items": "::convert::SendWhatsappTemplateMessageDtoV2"
    },
    "byPassMediaUrlValidation": {
      "type": "boolean",
      "description": "Bypass media URL validation",
      "examples": [
        false
      ]
    }
  },
  "required": [
    "messages"
  ],
  "title": "SendWhatsappTemplateMessagesDtoV2",
  "x-readme-ref-name": "SendWhatsappTemplateMessagesDtoV2",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default SendWhatsappTemplateMessagesDtoV2
