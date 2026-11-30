const PublicCallLicenseInvokeResponseDto = {
  "type": "object",
  "properties": {
    "success": {
      "type": "boolean",
      "examples": [
        true
      ]
    },
    "licensesRemaining": {
      "type": "number",
      "description": "Number of unassigned license slots left in the org after this call.",
      "examples": [
        1
      ]
    }
  },
  "title": "PublicCallLicenseInvokeResponseDto",
  "x-readme-ref-name": "PublicCallLicenseInvokeResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PublicCallLicenseInvokeResponseDto
