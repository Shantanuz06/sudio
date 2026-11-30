const PublicCallLicensePhoneDto = {
  "type": "object",
  "required": [
    "phone"
  ],
  "properties": {
    "phone": {
      "type": "string",
      "description": "Phone number of the team member, as stored on their user profile.",
      "examples": [
        "919881376321"
      ]
    }
  },
  "title": "PublicCallLicensePhoneDto",
  "x-readme-ref-name": "PublicCallLicensePhoneDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PublicCallLicensePhoneDto
