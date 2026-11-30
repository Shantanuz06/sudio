import SendInteractiveMessageCtaUrlButtonDto from './SendInteractiveMessageCtaUrlButtonDto.js';

const InteractiveMediaCtaButtonContent = {
  "title": "InteractiveMediaCtaButtonContent",
  "type": "object",
  "properties": {
    "body": {
      "type": "string",
      "description": "The body of the message to be sent",
      "examples": [
        "test"
      ]
    },
    "footer": {
      "type": "string",
      "description": "The footer text to be sent",
      "examples": [
        "asd"
      ]
    },
    "ctaButton": SendInteractiveMessageCtaUrlButtonDto,
    "fileName": {
      "type": "string",
      "description": "Optional file name to be shown for document media. If not provided for documents, a default name will be used.",
      "examples": [
        "image.jpeg"
      ]
    },
    "mediaUrl": {
      "type": "string",
      "description": "Public URL of the media to be used as interactive message header.",
      "examples": [
        "https://www.example.com/assets/blue-echeveria.jpeg"
      ]
    },
    "mediaType": {
      "type": "string",
      "description": "MIME type of the media. Supported: image/jpeg, image/png, video/mp4, application/pdf.",
      "enum": [
        "image/jpeg",
        "image/png",
        "video/mp4",
        "application/pdf"
      ],
      "examples": [
        "image/jpeg"
      ]
    }
  },
  "required": [
    "body",
    "mediaUrl",
    "mediaType",
    "ctaButton"
  ],
  "x-readme-ref-name": "InteractiveMediaCtaButtonContent"
} as const;
export default InteractiveMediaCtaButtonContent
