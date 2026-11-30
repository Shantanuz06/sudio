const GenerateCcAvenuePaymentLinkDto = {
  "type": "object",
  "properties": {
    "configurationName": {
      "type": "string",
      "description": "Payment configuration name on the WABA (must have CCAvenue credentials attached)."
    },
    "referenceId": {
      "type": "string",
      "description": "Unique order reference (max 35 chars, [A-Za-z0-9_.-]); generated if omitted. Pass this same value as orderDetails.referenceId in the order_details send.",
      "maxLength": 35
    },
    "items": {
      "type": "array",
      "description": "Line items — must match the items sent in the order_details message so the WhatsApp total equals the CCAvenue charge.",
      "items": {
        "type": "object",
        "properties": {
          "name": {
            "type": "string",
            "maxLength": 60
          },
          "amount": {
            "type": "number",
            "description": "Readable ₹ price per item, e.g. 934.00"
          },
          "quantity": {
            "type": "number",
            "description": "Quantity (integer >= 1)"
          },
          "saleAmount": {
            "type": "number",
            "description": "Discounted ₹ price per item"
          }
        },
        "required": [
          "name",
          "amount",
          "quantity"
        ]
      }
    },
    "tax": {
      "type": "number",
      "description": "Readable ₹ tax"
    },
    "shipping": {
      "type": "number",
      "description": "Readable ₹ shipping"
    },
    "discount": {
      "type": "number",
      "description": "Readable ₹ discount"
    },
    "billing": {
      "type": "object",
      "description": "Optional pre-fill of the CCAvenue billing page.",
      "properties": {
        "name": {
          "type": "string"
        },
        "email": {
          "type": "string"
        },
        "phone": {
          "type": "string"
        },
        "addressLine": {
          "type": "string"
        },
        "city": {
          "type": "string"
        },
        "state": {
          "type": "string"
        },
        "zip": {
          "type": "string"
        },
        "country": {
          "type": "string"
        }
      }
    }
  },
  "required": [
    "configurationName",
    "items"
  ],
  "title": "GenerateCCAvenuePaymentLinkDto",
  "x-readme-ref-name": "GenerateCCAvenuePaymentLinkDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default GenerateCcAvenuePaymentLinkDto
