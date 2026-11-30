const SendTemplateMessageContentTemplateDataBodyDtoV2 = {
  "description": "Template body. Placeholders must be key-value pairs, not strings.",
  "type": "object",
  "required": [
    "placeholders"
  ],
  "title": "SendTemplateMessageContentTemplateDataBodyDtoV2",
  "x-readme-ref-name": "SendTemplateMessageContentTemplateDataBodyDtoV2",
  "properties": {
    "placeholders": {
      "description": "Key-value pairs only. One object per variable e.g. [{ \"name\": \"John\" }, { \"url\": \"https://x.com\" }]",
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": {
          "type": "string"
        }
      }
    }
  }
} as const;
export default SendTemplateMessageContentTemplateDataBodyDtoV2
