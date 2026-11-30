import CreateTemplateHeaderComponentExample from './CreateTemplateHeaderComponentExample.js';

const CreateTemplateHeaderComponent = {
  "description": "Header Component",
  "type": "object",
  "required": [
    "format"
  ],
  "title": "CreateTemplateHeaderComponent",
  "x-readme-ref-name": "CreateTemplateHeaderComponent",
  "properties": {
    "format": {
      "type": "string",
      "description": "Header Format",
      "enum": [
        "TEXT",
        "IMAGE",
        "VIDEO",
        "DOCUMENT"
      ],
      "examples": [
        "TEXT"
      ]
    },
    "text": {
      "type": "string",
      "description": "Header Text (Present only if format is TEXT)",
      "maxLength": 60,
      "examples": [
        "Hello World"
      ]
    },
    "example": CreateTemplateHeaderComponentExample
  }
} as const;
export default CreateTemplateHeaderComponent
