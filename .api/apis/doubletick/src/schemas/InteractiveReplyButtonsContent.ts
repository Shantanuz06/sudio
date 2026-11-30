import SendInteractiveMessageButtonDto from './SendInteractiveMessageButtonDto.js';

const InteractiveReplyButtonsContent = {
  "title": "InteractiveReplyButtonsContent",
  "type": "object",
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
    "buttons": {
      "type": "array",
      "description": "Array of reply buttons to be send",
      "items": SendInteractiveMessageButtonDto
    }
  },
  "required": [
    "body",
    "buttons"
  ],
  "x-readme-ref-name": "InteractiveReplyButtonsContent"
} as const;
export default InteractiveReplyButtonsContent
