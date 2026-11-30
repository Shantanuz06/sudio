import CarouselCardCtaUrlParametersDto from './CarouselCardCtaUrlParametersDto.js';
import CarouselCardQuickReplyButtonDto from './CarouselCardQuickReplyButtonDto.js';

const CarouselCardActionDto = {
  "type": "object",
  "properties": {
    "type": {
      "type": "string",
      "enum": [
        "cta_url",
        "quick_reply"
      ],
      "description": "Action type. Use `cta_url` for a single URL button or `quick_reply` for one or more quick-reply buttons.",
      "examples": [
        "cta_url"
      ]
    },
    "name": {
      "type": "string",
      "enum": [
        "cta_url"
      ],
      "description": "Required when type is `cta_url`. Always the literal `cta_url`."
    },
    "parameters": CarouselCardCtaUrlParametersDto,
    "buttons": {
      "type": "array",
      "description": "Required when type is `quick_reply`. 1-2 quick-reply buttons.",
      "minItems": 1,
      "maxItems": 2,
      "items": CarouselCardQuickReplyButtonDto
    }
  },
  "required": [
    "type"
  ],
  "title": "CarouselCardActionDto",
  "x-readme-ref-name": "CarouselCardActionDto"
} as const;
export default CarouselCardActionDto
