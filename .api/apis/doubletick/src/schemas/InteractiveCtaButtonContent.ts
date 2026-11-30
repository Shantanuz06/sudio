import SendInteractiveMessageCtaUrlButtonDto from './SendInteractiveMessageCtaUrlButtonDto.js';

const InteractiveCtaButtonContent = {
  "title": "InteractiveCtaButtonContent",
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
    "ctaButton": SendInteractiveMessageCtaUrlButtonDto
  },
  "required": [
    "body",
    "ctaButton"
  ],
  "x-readme-ref-name": "InteractiveCtaButtonContent"
} as const;
export default InteractiveCtaButtonContent
