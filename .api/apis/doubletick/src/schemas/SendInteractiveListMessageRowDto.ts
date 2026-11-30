const SendInteractiveListMessageRowDto = {
  "type": "object",
  "required": [
    "id",
    "title"
  ],
  "title": "SendInteractiveListMessageRowDto",
  "x-readme-ref-name": "SendInteractiveListMessageRowDto",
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
      "description": "The title of row to be displayed",
      "maxLength": 24,
      "examples": [
        "Row title"
      ]
    },
    "description": {
      "type": "string",
      "description": "The description of row to be displayed",
      "maxLength": 72,
      "examples": [
        "Row description"
      ]
    }
  }
} as const;
export default SendInteractiveListMessageRowDto
