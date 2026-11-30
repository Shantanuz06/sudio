const SendTemplateMessageContentTemplateDataHeaderDto = {
  "description": "Template header",
  "type": "object",
  "title": "SendTemplateMessageContentTemplateDataHeaderDto",
  "x-readme-ref-name": "SendTemplateMessageContentTemplateDataHeaderDto",
  "properties": {
    "type": {
      "type": "string",
      "description": "Template header type",
      "enum": [
        "TEXT",
        "IMAGE",
        "DOCUMENT",
        "VIDEO",
        "LOCATION"
      ],
      "examples": [
        "TEXT"
      ]
    },
    "placeholder": {
      "type": "string",
      "description": "Template header text",
      "examples": [
        "Header text"
      ]
    },
    "mediaUrl": {
      "type": "string",
      "description": "Template header media link (only for IMAGE, VIDEO or DOCUMENT type)",
      "examples": [
        "https://example.com/image.png"
      ]
    },
    "filename": {
      "type": "string",
      "description": "Template header document caption",
      "examples": [
        "Document caption"
      ]
    },
    "latitude": {
      "type": "number",
      "description": "Template header location latitude",
      "examples": [
        -23.5505199
      ]
    },
    "longitude": {
      "type": "number",
      "description": "Template header location longitude",
      "examples": [
        -46.6333094
      ]
    }
  }
} as const;
export default SendTemplateMessageContentTemplateDataHeaderDto
