const CustomFieldDto = {
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "custom field name",
      "examples": [
        "field name"
      ]
    },
    "value": {
      "type": "string",
      "description": "custom field value",
      "examples": [
        "value"
      ]
    }
  },
  "required": [
    "name",
    "value"
  ],
  "title": "CustomFieldDto",
  "x-readme-ref-name": "CustomFieldDto"
} as const;
export default CustomFieldDto
