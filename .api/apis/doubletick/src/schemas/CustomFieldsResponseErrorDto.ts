const CustomFieldsResponseErrorDto = {
  "type": "object",
  "required": [
    "customField",
    "error"
  ],
  "title": "CustomFieldsResponseErrorDto",
  "x-readme-ref-name": "CustomFieldsResponseErrorDto",
  "properties": {
    "customField": {
      "type": "string",
      "description": "custom field name",
      "examples": [
        "custom field name 2"
      ]
    },
    "error": {
      "type": "string",
      "description": "error message",
      "examples": [
        "error message"
      ]
    }
  }
} as const;
export default CustomFieldsResponseErrorDto
