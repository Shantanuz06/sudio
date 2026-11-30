import OrderDetailsInputDto from './OrderDetailsInputDto.js';
import OrderMessageImageHeaderDto from './OrderMessageImageHeaderDto.js';

const SendWhatsappOrderMessageContentDto = {
  "type": "object",
  "properties": {
    "header": OrderMessageImageHeaderDto,
    "body": {
      "type": "string",
      "description": "Body text of the order message.",
      "examples": [
        "Great pick! Review the details and pay to confirm your booking."
      ]
    },
    "footer": {
      "type": "string",
      "examples": [
        "Secure payment via WhatsApp"
      ]
    },
    "orderDetails": OrderDetailsInputDto
  },
  "required": [
    "body",
    "orderDetails"
  ],
  "title": "SendWhatsappOrderMessageContentDto",
  "x-readme-ref-name": "SendWhatsappOrderMessageContentDto"
} as const;
export default SendWhatsappOrderMessageContentDto
