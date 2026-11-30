import OrderStatusInputDto from './OrderStatusInputDto.js';

const SendWhatsappOrderStatusContentDto = {
  "type": "object",
  "properties": {
    "body": {
      "type": "string",
      "maxLength": 1024,
      "description": "Body text of the order status message.",
      "examples": [
        "Your booking is confirmed"
      ]
    },
    "footer": {
      "type": "string",
      "examples": [
        "Thanks for choosing us"
      ]
    },
    "orderStatus": OrderStatusInputDto
  },
  "required": [
    "body",
    "orderStatus"
  ],
  "title": "SendWhatsappOrderStatusContentDto",
  "x-readme-ref-name": "SendWhatsappOrderStatusContentDto"
} as const;
export default SendWhatsappOrderStatusContentDto
