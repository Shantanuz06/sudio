import CarouselCardHeaderMediaDto from './CarouselCardHeaderMediaDto.js';

const CarouselCardHeaderDto = {
  "type": "object",
  "properties": {
    "type": {
      "type": "string",
      "enum": [
        "image",
        "video"
      ],
      "description": "Header type. Only image or video are supported on carousel cards.",
      "examples": [
        "image"
      ]
    },
    "image": CarouselCardHeaderMediaDto,
    "video": CarouselCardHeaderMediaDto
  },
  "required": [
    "type"
  ],
  "title": "CarouselCardHeaderDto",
  "x-readme-ref-name": "CarouselCardHeaderDto"
} as const;
export default CarouselCardHeaderDto
