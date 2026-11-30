import CarouselCardDto from './CarouselCardDto.js';
import SendInteractiveMediaCarouselBodyDto from './SendInteractiveMediaCarouselBodyDto.js';

const SendInteractiveMediaCarouselContentDto = {
  "type": "object",
  "properties": {
    "body": SendInteractiveMediaCarouselBodyDto,
    "cards": {
      "type": "array",
      "description": "Cards to display in the carousel. Min 2, max 10. All cards must use the same button type and same number of buttons.",
      "minItems": 2,
      "maxItems": 10,
      "items": CarouselCardDto
    }
  },
  "required": [
    "body",
    "cards"
  ],
  "title": "SendInteractiveMediaCarouselContentDto",
  "x-readme-ref-name": "SendInteractiveMediaCarouselContentDto"
} as const;
export default SendInteractiveMediaCarouselContentDto
