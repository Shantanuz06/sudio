import ButtonDto from './ButtonDto.js';
import ComponentVariableDto from './ComponentVariableDto.js';

const ComponentsDto = {
  "type": "object",
  "properties": {
    "type": {
      "type": "string",
      "enum": [
        "BODY",
        "HEADER",
        "FOOTER",
        "BUTTON"
      ],
      "description": "Component Type\n\n`BODY` `HEADER` `FOOTER` `BUTTON`",
      "examples": [
        "HEADER"
      ]
    },
    "format": {
      "type": "string",
      "enum": [
        "TEXT",
        "IMAGE",
        "DOCUMENT",
        "VIDEO",
        "LOCATION"
      ],
      "description": "Template Component Format (Present when type is HEADER)\n\n`TEXT` `IMAGE` `DOCUMENT` `VIDEO` `LOCATION`",
      "examples": [
        "TEXT"
      ]
    },
    "text": {
      "type": "string",
      "description": "Present WHEN type is BODY/FOOTER or type is HEADER and format is TEXT"
    },
    "variables": {
      "description": "Present when type is HEADER/BODY",
      "type": "array",
      "items": ComponentVariableDto
    },
    "buttons": {
      "description": "Present when type is BUTTON",
      "type": "array",
      "items": ButtonDto
    }
  },
  "required": [
    "type"
  ],
  "title": "ComponentsDto",
  "x-readme-ref-name": "ComponentsDto"
} as const;
export default ComponentsDto
