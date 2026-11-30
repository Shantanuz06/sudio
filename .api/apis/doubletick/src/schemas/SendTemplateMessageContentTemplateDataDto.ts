import SendTemplateMessageContentTemplateCarouselCardsDto from './SendTemplateMessageContentTemplateCarouselCardsDto.js';
import SendTemplateMessageContentTemplateDataBodyDto from './SendTemplateMessageContentTemplateDataBodyDto.js';
import SendTemplateMessageContentTemplateDataButtonDto from './SendTemplateMessageContentTemplateDataButtonDto.js';
import SendTemplateMessageContentTemplateDataHeaderDto from './SendTemplateMessageContentTemplateDataHeaderDto.js';

const SendTemplateMessageContentTemplateDataDto = {
  "description": "Template data",
  "type": "object",
  "title": "SendTemplateMessageContentTemplateDataDto",
  "x-readme-ref-name": "SendTemplateMessageContentTemplateDataDto",
  "properties": {
    "header": SendTemplateMessageContentTemplateDataHeaderDto,
    "body": SendTemplateMessageContentTemplateDataBodyDto,
    "buttons": {
      "description": "Template buttons",
      "type": "array",
      "items": SendTemplateMessageContentTemplateDataButtonDto
    },
    "cards": {
      "description": "Template carousel cards",
      "type": "array",
      "items": SendTemplateMessageContentTemplateCarouselCardsDto
    }
  }
} as const;
export default SendTemplateMessageContentTemplateDataDto
