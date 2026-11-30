import CreateTemplateBodyComponent from './CreateTemplateBodyComponent.js';
import CreateTemplateButtonDto from './CreateTemplateButtonDto.js';
import CreateTemplateCarouselHeaderComponent from './CreateTemplateCarouselHeaderComponent.js';

const CreateTemplateCardComponentsDto = {
  "type": "object",
  "required": [
    "header",
    "buttons"
  ],
  "title": "CreateTemplateCardComponentsDto",
  "x-readme-ref-name": "CreateTemplateCardComponentsDto",
  "properties": {
    "header": CreateTemplateCarouselHeaderComponent,
    "body": CreateTemplateBodyComponent,
    "buttons": {
      "description": "Carousel Card Buttons Component",
      "type": "array",
      "items": CreateTemplateButtonDto
    }
  }
} as const;
export default CreateTemplateCardComponentsDto
