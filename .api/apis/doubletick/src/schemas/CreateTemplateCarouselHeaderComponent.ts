import CreateTemplateHeaderComponentExample from './CreateTemplateHeaderComponentExample.js';

const CreateTemplateCarouselHeaderComponent = {
  "description": "Carousel Card Header Component",
  "type": "object",
  "required": [
    "format",
    "example"
  ],
  "title": "CreateTemplateCarouselHeaderComponent",
  "x-readme-ref-name": "CreateTemplateCarouselHeaderComponent",
  "properties": {
    "format": {
      "type": "string",
      "description": "Header Format",
      "enum": [
        "IMAGE",
        "VIDEO"
      ]
    },
    "example": CreateTemplateHeaderComponentExample
  }
} as const;
export default CreateTemplateCarouselHeaderComponent
