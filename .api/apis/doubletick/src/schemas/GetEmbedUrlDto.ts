const GetEmbedUrlDto = {
  "type": "object",
  "required": [
    "phone"
  ],
  "properties": {
    "phone": {
      "type": "string",
      "description": "WhatsApp phone number of the contact in international format. No + or spaces.",
      "examples": [
        "919876543210"
      ]
    },
    "integrationId": {
      "type": "string",
      "description": "DoubleTick integration ID (intg_xxx). If omitted, the primary connected WhatsApp integration is used automatically.",
      "examples": [
        "intg_xxx"
      ]
    },
    "wabaNumber": {
      "type": "string",
      "description": "WhatsApp Business Account Number",
      "examples": [
        "919000000000"
      ]
    }
  },
  "title": "GetEmbedUrlDto",
  "x-readme-ref-name": "GetEmbedUrlDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default GetEmbedUrlDto
