const CreateCustomEventDto = {
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Name of the custom event. Unique within your organization, without regard to case. Use this name when you fire the event.",
      "minLength": 3,
      "maxLength": 100,
      "examples": [
        "order_placed"
      ]
    },
    "description": {
      "type": "string",
      "description": "Optional. What the event means, for your team.",
      "maxLength": 1000,
      "examples": [
        "Customer placed an order on the website"
      ]
    }
  },
  "required": [
    "name"
  ],
  "title": "CreateCustomEventDto",
  "x-readme-ref-name": "CreateCustomEventDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default CreateCustomEventDto
