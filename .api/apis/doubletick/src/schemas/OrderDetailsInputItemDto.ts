import OrderDetailsInputAddressDto from './OrderDetailsInputAddressDto.js';

const OrderDetailsInputItemDto = {
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "maxLength": 60,
      "examples": [
        "Goa 3N/4D Package"
      ]
    },
    "amount": {
      "type": "number",
      "description": "Readable price per item (e.g. 2.00). Backend converts to Meta value/offset.",
      "examples": [
        8
      ]
    },
    "quantity": {
      "type": "integer",
      "minimum": 1,
      "examples": [
        1
      ]
    },
    "saleAmount": {
      "type": "number",
      "description": "Optional discounted per-item price.",
      "examples": [
        2
      ]
    },
    "retailerId": {
      "type": "string",
      "examples": [
        "SKU-GOA-01"
      ]
    },
    "countryOfOrigin": {
      "type": "string",
      "examples": [
        "IN"
      ]
    },
    "importerName": {
      "type": "string",
      "examples": [
        "Acme Imports"
      ]
    },
    "importerAddress": OrderDetailsInputAddressDto
  },
  "required": [
    "name",
    "amount",
    "quantity"
  ],
  "title": "OrderDetailsInputItemDto",
  "x-readme-ref-name": "OrderDetailsInputItemDto"
} as const;
export default OrderDetailsInputItemDto
