import SendTemplateMessageContentTemplateDataButtonDto from './SendTemplateMessageContentTemplateDataButtonDto.js';

const SendTemplateMessageContentTemplateCarouselCardsDtoV2 = {
  "type": "object",
  "title": "SendTemplateMessageContentTemplateCarouselCardsDtoV2",
  "x-readme-ref-name": "SendTemplateMessageContentTemplateCarouselCardsDtoV2",
  "properties": {
    "cardIndex": {
      "type": "number",
      "description": "Index of the card",
      "examples": [
        0
      ]
    },
    "components": {
      "type": "object",
      "properties": {
        "header": {
          "type": "object",
          "properties": {
            "type": {
              "type": "string",
              "enum": [
                "IMAGE",
                "VIDEO"
              ]
            },
            "mediaUrl": {
              "type": "string"
            }
          }
        },
        "body": "::convert::SendTemplateMessageContentTemplateDataBodyDtoV2",
        "buttons": {
          "type": "array",
          "items": SendTemplateMessageContentTemplateDataButtonDto
        }
      }
    }
  }
} as const;
export default SendTemplateMessageContentTemplateCarouselCardsDtoV2
