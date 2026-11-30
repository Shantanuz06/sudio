import CreateTemplateCarouselCard from './CreateTemplateCarouselCard.js';

const CreateTemplateCarouselComponent = {
  "description": "Carousel Component (MARKETING only). Send it with `body`; header, footer and buttons are not allowed at the top level.\n\nRules:\n\n- 1 to 10 cards\n- Every card needs an IMAGE or VIDEO header, same format for all cards\n- Every card needs 1 to 2 buttons (QUICK_REPLY, URL, PHONE_NUMBER), same types in the same order on all cards\n- Card body max 160 characters",
  "type": "object",
  "required": [
    "cards"
  ],
  "title": "CreateTemplateCarouselComponent",
  "x-readme-ref-name": "CreateTemplateCarouselComponent",
  "properties": {
    "cards": {
      "description": "Carousel Cards",
      "type": "array",
      "items": CreateTemplateCarouselCard
    }
  }
} as const;
export default CreateTemplateCarouselComponent
