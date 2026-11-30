const UnblockCustomerDto = {
  "type": "object",
  "properties": {
    "phone": {
      "type": "string",
      "description": "The phone number of customer which unblock operation will be performed",
      "minLength": 10,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "+919999999999"
      ]
    }
  },
  "required": [
    "phone"
  ],
  "title": "UnblockCustomerDto",
  "x-readme-ref-name": "UnblockCustomerDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default UnblockCustomerDto
