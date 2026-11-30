const DeleteCustomerResponseDto = {
  "type": "object",
  "properties": {
    "message": {
      "type": "string",
      "examples": [
        "Your request has been queued for deletion."
      ]
    },
    "notFoundPhoneNumbers": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Phone numbers from the request that did not match any customer for this org",
      "examples": [
        "919876500000"
      ]
    }
  },
  "required": [
    "message"
  ],
  "title": "DeleteCustomerResponseDto",
  "x-readme-ref-name": "DeleteCustomerResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default DeleteCustomerResponseDto
