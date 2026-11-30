const DeleteCustomerDto = {
  "type": "object",
  "properties": {
    "phoneNumbers": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Array of customer phone numbers to delete (max 10 per request)",
      "maxItems": 10,
      "examples": [
        "919876543210",
        "919876500000"
      ]
    }
  },
  "required": [
    "phoneNumbers"
  ],
  "title": "DeleteCustomerDto",
  "x-readme-ref-name": "DeleteCustomerDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default DeleteCustomerDto
