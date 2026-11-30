const CreateTemplateButtonDto = {
  "type": "object",
  "required": [
    "type"
  ],
  "title": "CreateTemplateButtonDto",
  "x-readme-ref-name": "CreateTemplateButtonDto",
  "properties": {
    "type": {
      "type": "string",
      "description": "Button Type",
      "enum": [
        "QUICK_REPLY",
        "URL",
        "PHONE_NUMBER",
        "VOICE_CALL",
        "REQUEST_CONTACT_INFO"
      ],
      "examples": [
        "URL"
      ]
    },
    "text": {
      "type": "string",
      "description": "Button text is required (max 25 chars) except VOICE_CALL (optional, max 20 chars, default is \"Call Now\") and for REQUEST_CONTACT_INFO not allowed.",
      "maxLength": 25,
      "minLength": 1,
      "examples": [
        "Button text"
      ]
    },
    "url": {
      "type": "string",
      "description": "Button Url (Present only if type is URL)",
      "examples": [
        "https://example.com"
      ]
    },
    "example": {
      "type": "string",
      "description": "Button Url Example Parameter (Present only if type is URL and url contains variable)"
    },
    "phoneNumber": {
      "type": "string",
      "description": "Button Phone Number (Present only if type is PHONE_NUMBER)"
    },
    "ttlMinutes": {
      "type": "number",
      "description": "Time to live for voice call button in minutes (Present only if type is VOICE_CALL while creating template).",
      "minimum": 1440,
      "maximum": 43200
    }
  }
} as const;
export default CreateTemplateButtonDto
