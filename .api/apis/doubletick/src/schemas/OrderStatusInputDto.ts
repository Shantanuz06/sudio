const OrderStatusInputDto = {
  "type": "object",
  "properties": {
    "referenceId": {
      "type": "string",
      "description": "Reference id of the order (the reference_id used in the order_details message).",
      "examples": [
        "pay_abc123xyz"
      ]
    },
    "status": {
      "type": "string",
      "enum": [
        "pending",
        "processing",
        "partially_shipped",
        "shipped",
        "completed",
        "canceled"
      ],
      "description": "Fulfillment status to transition the order to.",
      "examples": [
        "completed"
      ]
    },
    "description": {
      "type": "string",
      "description": "Optional status description.",
      "examples": [
        "Booking confirmed"
      ]
    }
  },
  "required": [
    "referenceId",
    "status"
  ],
  "title": "OrderStatusInputDto",
  "x-readme-ref-name": "OrderStatusInputDto"
} as const;
export default OrderStatusInputDto
