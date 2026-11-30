import CustomFieldsResponseErrorDto from './CustomFieldsResponseErrorDto.js';

const CustomFieldsResponseDto = {
  "description": "custom fields response",
  "type": "object",
  "required": [
    "added",
    "errored"
  ],
  "title": "CustomFieldsResponseDto",
  "x-readme-ref-name": "CustomFieldsResponseDto",
  "properties": {
    "added": {
      "description": "Array of custom fields added",
      "type": "array",
      "items": {
        "type": "string",
        "examples": [
          "tag name"
        ]
      }
    },
    "errored": {
      "description": "Array of custom fields errored",
      "type": "array",
      "items": CustomFieldsResponseErrorDto
    }
  }
} as const;
export default CustomFieldsResponseDto
