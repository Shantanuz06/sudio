const DeleteCustomEventDto = {
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Name of the custom event to delete. Matched without regard to case.",
      "minLength": 3,
      "maxLength": 100,
      "examples": [
        "order_placed"
      ]
    }
  },
  "required": [
    "name"
  ],
  "title": "DeleteCustomEventDto",
  "x-readme-ref-name": "DeleteCustomEventDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default DeleteCustomEventDto
