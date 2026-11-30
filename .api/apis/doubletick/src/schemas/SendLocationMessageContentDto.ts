const SendLocationMessageContentDto = {
  "description": "Location message to be sent",
  "type": "object",
  "required": [
    "latitude",
    "longitude"
  ],
  "title": "SendLocationMessageContentDto",
  "x-readme-ref-name": "SendLocationMessageContentDto",
  "properties": {
    "latitude": {
      "type": "number",
      "description": "The latitude of the location",
      "examples": [
        19.082502
      ]
    },
    "longitude": {
      "type": "number",
      "description": "The longitude of the location",
      "examples": [
        72.7163737
      ]
    },
    "name": {
      "type": "string",
      "description": "The name of the location",
      "examples": [
        "Mumbai"
      ]
    },
    "address": {
      "type": "string",
      "description": "The address of the location",
      "examples": [
        "Mumbai, Maharashtra, India"
      ]
    }
  }
} as const;
export default SendLocationMessageContentDto
