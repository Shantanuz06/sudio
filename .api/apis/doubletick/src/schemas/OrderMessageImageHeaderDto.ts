const OrderMessageImageHeaderDto = {
  "description": "Optional image thumbnail header.",
  "type": "object",
  "required": [
    "link"
  ],
  "title": "OrderMessageImageHeaderDto",
  "x-readme-ref-name": "OrderMessageImageHeaderDto",
  "properties": {
    "link": {
      "type": "string",
      "description": "Public image URL for the order thumbnail header (Meta only supports image headers on order_details).",
      "examples": [
        "https://example.com/thumb.jpg"
      ]
    }
  }
} as const;
export default OrderMessageImageHeaderDto
