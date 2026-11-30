const SendInteractiveMediaCarouselBodyDto = {
  "type": "object",
  "properties": {
    "text": {
      "type": "string",
      "description": "Main message body text shown above the carousel. Max 1024 characters.",
      "maxLength": 1024,
      "examples": [
        "Of course! Here are three of our latest arrivals, each under $25:"
      ]
    }
  },
  "required": [
    "text"
  ],
  "title": "SendInteractiveMediaCarouselBodyDto",
  "x-readme-ref-name": "SendInteractiveMediaCarouselBodyDto"
} as const;
export default SendInteractiveMediaCarouselBodyDto
