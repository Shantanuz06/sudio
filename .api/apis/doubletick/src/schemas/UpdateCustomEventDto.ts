const UpdateCustomEventDto = {
  "type": "object",
  "description": "Send `name` plus at least one of `newName` or `description`.",
  "properties": {
    "name": {
      "type": "string",
      "description": "Current name of the custom event. Matched without regard to case.",
      "minLength": 3,
      "maxLength": 100,
      "examples": [
        "order_placed"
      ]
    },
    "newName": {
      "type": "string",
      "description": "Optional. Send this, `description`, or both. New name. Unique within your organization, without regard to case.",
      "minLength": 3,
      "maxLength": 100,
      "examples": [
        "order_completed"
      ]
    },
    "description": {
      "type": "string",
      "description": "Optional. Send this, `newName`, or both. New description of the custom event.",
      "maxLength": 1000,
      "examples": [
        "Customer placed an order on the website"
      ]
    }
  },
  "required": [
    "name"
  ],
  "title": "UpdateCustomEventDto",
  "x-readme-ref-name": "UpdateCustomEventDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default UpdateCustomEventDto
