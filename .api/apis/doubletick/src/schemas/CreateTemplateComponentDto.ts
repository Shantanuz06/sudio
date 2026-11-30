import CreateTemplateBodyComponent from './CreateTemplateBodyComponent.js';
import CreateTemplateButtonDto from './CreateTemplateButtonDto.js';
import CreateTemplateCarouselComponent from './CreateTemplateCarouselComponent.js';
import CreateTemplateFooterComponent from './CreateTemplateFooterComponent.js';
import CreateTemplateHeaderComponent from './CreateTemplateHeaderComponent.js';

const CreateTemplateComponentDto = {
  "description": "Template Components",
  "type": "object",
  "required": [
    "body"
  ],
  "title": "CreateTemplateComponentDto",
  "x-readme-ref-name": "CreateTemplateComponentDto",
  "properties": {
    "header": CreateTemplateHeaderComponent,
    "body": CreateTemplateBodyComponent,
    "footer": CreateTemplateFooterComponent,
    "buttons": {
      "description": "Buttons Component.\n\nCombination rules:\n\n- REQUEST_CONTACT_INFO must be the only button in the template\n- VOICE_CALL cannot be combined with PHONE_NUMBER\n- Max 1 each: VOICE_CALL, PHONE_NUMBER\n- Max 2: URL\n- QUICK_REPLY buttons must be grouped together, not alternated with other button types\n- No two buttons can share the same text",
      "type": "array",
      "items": CreateTemplateButtonDto
    },
    "carousel": CreateTemplateCarouselComponent
  }
} as const;
export default CreateTemplateComponentDto
