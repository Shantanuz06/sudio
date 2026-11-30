import CarouselCardActionDto from './CarouselCardActionDto.js';
import CarouselCardBodyDto from './CarouselCardBodyDto.js';
import CarouselCardHeaderDto from './CarouselCardHeaderDto.js';

const CarouselCardDto = {
  "type": "object",
  "properties": {
    "header": CarouselCardHeaderDto,
    "body": CarouselCardBodyDto,
    "action": CarouselCardActionDto
  },
  "required": [
    "header",
    "action"
  ],
  "title": "CarouselCardDto",
  "x-readme-ref-name": "CarouselCardDto"
} as const;
export default CarouselCardDto
