import CreateTemplateCardComponentsDto from './CreateTemplateCardComponentsDto.js';

const CreateTemplateCarouselCard = {
  "type": "object",
  "required": [
    "components"
  ],
  "title": "CreateTemplateCarouselCard",
  "x-readme-ref-name": "CreateTemplateCarouselCard",
  "properties": {
    "components": {
      "description": "Carousel Card Components (array with one object)",
      "type": "array",
      "items": CreateTemplateCardComponentsDto
    }
  }
} as const;
export default CreateTemplateCarouselCard
