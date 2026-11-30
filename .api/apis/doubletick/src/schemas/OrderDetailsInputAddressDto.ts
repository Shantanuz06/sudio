const OrderDetailsInputAddressDto = {
  "type": "object",
  "properties": {
    "addressLine1": {
      "type": "string",
      "examples": [
        "12 MG Road"
      ]
    },
    "addressLine2": {
      "type": "string",
      "examples": [
        "Near Central Mall"
      ]
    },
    "city": {
      "type": "string",
      "examples": [
        "Bengaluru"
      ]
    },
    "state": {
      "type": "string",
      "examples": [
        "Karnataka"
      ]
    },
    "countryCode": {
      "type": "string",
      "examples": [
        "IN"
      ]
    },
    "postalCode": {
      "type": "string",
      "examples": [
        "560001"
      ]
    },
    "zoneCode": {
      "type": "string",
      "examples": [
        "KA"
      ]
    }
  },
  "required": [
    "addressLine1",
    "city",
    "countryCode",
    "postalCode"
  ],
  "title": "OrderDetailsInputAddressDto",
  "x-readme-ref-name": "OrderDetailsInputAddressDto"
} as const;
export default OrderDetailsInputAddressDto
