const CarouselCardQuickReplyButtonDto = {
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "description": "Quick-reply button id. Max 256 chars.",
      "maxLength": 256,
      "examples": [
        "learn-blue-echeveria"
      ]
    },
    "title": {
      "type": "string",
      "description": "Quick-reply button label. Max 20 chars.",
      "maxLength": 20,
      "examples": [
        "Learn more"
      ]
    }
  },
  "required": [
    "id",
    "title"
  ],
  "title": "CarouselCardQuickReplyButtonDto",
  "x-readme-ref-name": "CarouselCardQuickReplyButtonDto"
} as const;
export default CarouselCardQuickReplyButtonDto
