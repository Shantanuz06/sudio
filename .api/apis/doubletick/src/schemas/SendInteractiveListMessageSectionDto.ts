import SendInteractiveListMessageRowDto from './SendInteractiveListMessageRowDto.js';

const SendInteractiveListMessageSectionDto = {
  "type": "object",
  "required": [
    "rows"
  ],
  "title": "SendInteractiveListMessageSectionDto",
  "x-readme-ref-name": "SendInteractiveListMessageSectionDto",
  "properties": {
    "title": {
      "type": "string",
      "description": "The title of section to be displayed",
      "maxLength": 24,
      "examples": [
        "Section title"
      ]
    },
    "rows": {
      "type": "array",
      "description": "Array of sections to be sent",
      "items": SendInteractiveListMessageRowDto
    }
  }
} as const;
export default SendInteractiveListMessageSectionDto
