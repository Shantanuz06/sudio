const BlockCustomerDto = {
  "type": "object",
  "properties": {
    "phone": {
      "type": "string",
      "description": "The phone number of customer which block operation will be performed",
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
  "title": "BlockCustomerDto",
  "x-readme-ref-name": "BlockCustomerDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default BlockCustomerDto
