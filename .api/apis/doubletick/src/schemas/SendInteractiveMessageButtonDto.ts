const SendInteractiveMessageButtonDto = {
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "description": "A unique identifier",
      "maxLength": 60,
      "examples": [
        "uuid-v4"
      ]
    },
    "title": {
      "type": "string",
      "description": "The title of button to be displayed",
      "maxLength": 20,
      "examples": [
        "Button title"
      ]
    }
  },
  "required": [
    "id",
    "title"
  ],
  "title": "SendInteractiveMessageButtonDto",
  "x-readme-ref-name": "SendInteractiveMessageButtonDto"
} as const;
export default SendInteractiveMessageButtonDto
