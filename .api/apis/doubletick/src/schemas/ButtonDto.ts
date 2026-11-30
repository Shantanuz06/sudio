import ButtonVariableDto from './ButtonVariableDto.js';

const ButtonDto = {
  "type": "object",
  "properties": {
    "type": {
      "type": "string",
      "description": "Button Type\n\n`QUICK_REPLY` `URL` `PHONE_NUMBER`",
      "enum": [
        "QUICK_REPLY",
        "URL",
        "PHONE_NUMBER"
      ],
      "examples": [
        "URL"
      ]
    },
    "text": {
      "type": "string",
      "description": "Button Text",
      "examples": [
        "Button Text"
      ]
    },
    "url": {
      "type": "string",
      "description": "Button Url (Present only if type is URL)"
    },
    "phoneNumber": {
      "type": "string",
      "description": "Button Phone Number (Present only if type is PHONE_NUMBER)"
    },
    "variables": {
      "description": "Button Variables (Present when type is URL)",
      "type": "array",
      "items": ButtonVariableDto
    }
  },
  "required": [
    "text",
    "type"
  ],
  "title": "ButtonDto",
  "x-readme-ref-name": "ButtonDto"
} as const;
export default ButtonDto
