import SendInteractiveListMessageSectionDto from './SendInteractiveListMessageSectionDto.js';

const SendInteractiveListMessageContentDto = {
  "description": "Text message to be sent",
  "type": "object",
  "required": [
    "body",
    "button",
    "sections"
  ],
  "title": "SendInteractiveListMessageContentDto",
  "x-readme-ref-name": "SendInteractiveListMessageContentDto",
  "properties": {
    "header": {
      "type": "string",
      "description": "The header text to be sent",
      "maxLength": 60,
      "examples": [
        "Header text"
      ]
    },
    "body": {
      "type": "string",
      "description": "The body of the message to be sent",
      "maxLength": 1024,
      "examples": [
        "Message body"
      ]
    },
    "footer": {
      "type": "string",
      "description": "The footer text to be sent",
      "maxLength": 20,
      "examples": [
        "Footer text"
      ]
    },
    "button": {
      "type": "string",
      "description": "The button for opening the list",
      "maxLength": 20,
      "examples": [
        "Button text"
      ]
    },
    "sections": {
      "type": "array",
      "description": "Array of sections to be sent",
      "items": SendInteractiveListMessageSectionDto
    }
  }
} as const;
export default SendInteractiveListMessageContentDto
