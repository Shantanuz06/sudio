import SendInteractiveMessageButtonDto from './SendInteractiveMessageButtonDto.js';

const InteractiveMediaReplyButtonsContent = {
  "title": "InteractiveMediaReplyButtonsContent",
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
    "buttons": {
      "type": "array",
      "description": "Array of reply buttons to be send",
      "items": SendInteractiveMessageButtonDto
    },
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
    "buttons"
  ],
  "x-readme-ref-name": "InteractiveMediaReplyButtonsContent"
} as const;
export default InteractiveMediaReplyButtonsContent
