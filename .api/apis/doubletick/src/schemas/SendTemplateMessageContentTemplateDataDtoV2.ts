import SendTemplateMessageContentTemplateDataButtonDto from './SendTemplateMessageContentTemplateDataButtonDto.js';

const SendTemplateMessageContentTemplateDataDtoV2 = {
  "type": "object",
  "title": "SendTemplateMessageContentTemplateDataDtoV2",
  "x-readme-ref-name": "SendTemplateMessageContentTemplateDataDtoV2",
  "properties": {
    "header": "::convert::SendTemplateMessageContentTemplateDataHeaderDtoV2",
    "body": "::convert::SendTemplateMessageContentTemplateDataBodyDtoV2",
    "buttons": {
      "description": "Template buttons",
      "type": "array",
      "items": SendTemplateMessageContentTemplateDataButtonDto
    },
    "cards": {
      "description": "Carousel cards. Card body placeholders: key-value pairs only.",
      "type": "array",
      "items": "::convert::SendTemplateMessageContentTemplateCarouselCardsDtoV2"
    }
  }
} as const;
export default SendTemplateMessageContentTemplateDataDtoV2
