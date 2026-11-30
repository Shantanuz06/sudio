const CarouselCardBodyDto = {
  "type": "object",
  "properties": {
    "text": {
      "type": "string",
      "description": "Card body text. Max 160 characters and up to 2 line breaks.",
      "maxLength": 160,
      "examples": [
        "*Blue Echeveria*\\n\\nA rosette-shaped succulent."
      ]
    }
  },
  "required": [
    "text"
  ],
  "title": "CarouselCardBodyDto",
  "x-readme-ref-name": "CarouselCardBodyDto"
} as const;
export default CarouselCardBodyDto
