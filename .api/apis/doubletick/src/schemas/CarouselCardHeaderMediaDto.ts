const CarouselCardHeaderMediaDto = {
  "type": "object",
  "properties": {
    "link": {
      "type": "string",
      "description": "Publicly accessible URL of the card header media (must be a `link`; uploaded media `id` is not accepted by Meta for carousel cards).",
      "examples": [
        "https://www.example.com/assets/blue-echeveria.jpeg"
      ]
    }
  },
  "required": [
    "link"
  ],
  "title": "CarouselCardHeaderMediaDto",
  "x-readme-ref-name": "CarouselCardHeaderMediaDto"
} as const;
export default CarouselCardHeaderMediaDto
