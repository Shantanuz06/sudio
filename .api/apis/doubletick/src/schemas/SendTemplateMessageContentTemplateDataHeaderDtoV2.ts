const SendTemplateMessageContentTemplateDataHeaderDtoV2 = {
  "description": "Template header (type, mediaUrl)",
  "type": "object",
  "title": "SendTemplateMessageContentTemplateDataHeaderDtoV2",
  "x-readme-ref-name": "SendTemplateMessageContentTemplateDataHeaderDtoV2",
  "properties": {
    "type": {
      "type": "string",
      "description": "Template header type",
      "enum": [
        "TEXT",
        "IMAGE",
        "DOCUMENT",
        "VIDEO"
      ],
      "examples": [
        "TEXT"
      ]
    },
    "mediaUrl": {
      "type": "string",
      "description": "Media link (IMAGE, VIDEO, DOCUMENT)",
      "examples": [
        "https://example.com/image.png"
      ]
    }
  }
} as const;
export default SendTemplateMessageContentTemplateDataHeaderDtoV2
