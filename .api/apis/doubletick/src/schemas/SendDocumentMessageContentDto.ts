const SendDocumentMessageContentDto = {
  "description": "Document message to be sent",
  "type": "object",
  "required": [
    "mediaUrl"
  ],
  "title": "SendDocumentMessageContentDto",
  "x-readme-ref-name": "SendDocumentMessageContentDto",
  "properties": {
    "mediaUrl": {
      "type": "string",
      "description": "URL of the media to be sent",
      "minLength": 1,
      "maxLength": 2048,
      "examples": [
        "https://example.com/image.jpg"
      ]
    },
    "caption": {
      "type": "string",
      "description": "Caption for the media",
      "minLength": 1,
      "maxLength": 3000,
      "examples": [
        "This is a caption"
      ]
    },
    "filename": {
      "type": "string",
      "description": "The filename of the document",
      "examples": [
        "Example File Name"
      ]
    }
  }
} as const;
export default SendDocumentMessageContentDto
