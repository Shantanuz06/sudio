import SendWhatsappTemplateMessageDto from './SendWhatsappTemplateMessageDto.js';

const SendWhatsappTemplateMessagesDto = {
  "type": "object",
  "properties": {
    "messages": {
      "description": "Array of template messages to be sent",
      "type": "array",
      "items": SendWhatsappTemplateMessageDto
    }
  },
  "required": [
    "messages"
  ],
  "title": "SendWhatsappTemplateMessagesDto",
  "x-readme-ref-name": "SendWhatsappTemplateMessagesDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default SendWhatsappTemplateMessagesDto
