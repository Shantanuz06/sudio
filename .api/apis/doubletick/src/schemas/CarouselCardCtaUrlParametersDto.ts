const CarouselCardCtaUrlParametersDto = {
  "type": "object",
  "properties": {
    "display_text": {
      "type": "string",
      "description": "Visible URL button label. Max 20 chars.",
      "maxLength": 20,
      "examples": [
        "Buy now"
      ]
    },
    "url": {
      "type": "string",
      "description": "URL the button opens.",
      "examples": [
        "https://shop.example.com/latest/blue-echeveria"
      ]
    }
  },
  "required": [
    "display_text",
    "url"
  ],
  "title": "CarouselCardCtaUrlParametersDto",
  "x-readme-ref-name": "CarouselCardCtaUrlParametersDto"
} as const;
export default CarouselCardCtaUrlParametersDto
