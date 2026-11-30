import SendTemplateMessageContentTemplateDataBodyDto from './SendTemplateMessageContentTemplateDataBodyDto.js';
import SendTemplateMessageContentTemplateDataButtonDto from './SendTemplateMessageContentTemplateDataButtonDto.js';

const SendTemplateMessageContentTemplateCarouselCardsDto = {
  "type": "object",
  "required": [
    "type"
  ],
  "title": "SendTemplateMessageContentTemplateCarouselCardsDto",
  "x-readme-ref-name": "SendTemplateMessageContentTemplateCarouselCardsDto",
  "properties": {
    "cardIndex": {
      "type": "number",
      "description": "Index of the card - 0 Represents the first card",
      "examples": [
        "0"
      ]
    },
    "components": {
      "type": "object",
      "description": "Carousel cards components",
      "properties": {
        "header": {
          "description": "Carousel card header",
          "type": "object",
          "properties": {
            "type": {
              "type": "string",
              "description": "Carousel card header type",
              "enum": [
                "IMAGE",
                "VIDEO"
              ],
              "examples": [
                "IMAGE"
              ]
            },
            "mediaUrl": {
              "type": "string",
              "description": "Carousel card header media link (only for IMAGE, VIDEO type)",
              "examples": [
                "https://example.com/image.png"
              ]
            }
          }
        },
        "body": SendTemplateMessageContentTemplateDataBodyDto,
        "buttons": {
          "description": "Carousel card buttons",
          "type": "array",
          "items": SendTemplateMessageContentTemplateDataButtonDto
        }
      }
    }
  }
} as const;
export default SendTemplateMessageContentTemplateCarouselCardsDto
