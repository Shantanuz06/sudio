const CustomEvent = {
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid",
      "examples": [
        "3f6c2a1e-8b4d-4c2a-9e1f-5a7b8c9d0e1f"
      ]
    },
    "name": {
      "type": "string",
      "examples": [
        "order_placed"
      ]
    },
    "description": {
      "type": [
        "string",
        "null"
      ],
      "examples": [
        "Customer placed an order on the website"
      ]
    },
    "totalExecutionCount": {
      "type": "number",
      "description": "How many times the event has been fired.",
      "examples": [
        0
      ]
    },
    "dateCreated": {
      "type": "string",
      "format": "date-time",
      "examples": [
        "2026-11-18T10:00:00.000Z"
      ]
    },
    "dateUpdated": {
      "type": "string",
      "format": "date-time",
      "examples": [
        "2026-11-18T10:00:00.000Z"
      ]
    }
  },
  "title": "CustomEvent",
  "x-readme-ref-name": "CustomEvent",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default CustomEvent
