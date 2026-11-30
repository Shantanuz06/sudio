const SendInteractiveMessageCtaUrlButtonDto = {
  "description": "URL button to send",
  "type": "object",
  "required": [
    "display_text",
    "url"
  ],
  "title": "SendInteractiveMessageCtaUrlButtonDto",
  "x-readme-ref-name": "SendInteractiveMessageCtaUrlButtonDto",
  "properties": {
    "display_text": {
      "type": "string",
      "description": "Visible URL button label (Max 20 chars)",
      "maxLength": 20,
      "examples": [
        "See Dates"
      ]
    },
    "url": {
      "type": "string",
      "description": "URL which will be opened when clicked on button",
      "examples": [
        "https://example.com/schedule"
      ]
    }
  }
} as const;
export default SendInteractiveMessageCtaUrlButtonDto
