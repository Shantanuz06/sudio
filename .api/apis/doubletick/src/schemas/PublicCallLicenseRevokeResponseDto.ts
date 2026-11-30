const PublicCallLicenseRevokeResponseDto = {
  "type": "object",
  "properties": {
    "revoked": {
      "type": "boolean",
      "examples": [
        true
      ]
    },
    "licenseCount": {
      "type": "number",
      "description": "Number of currently active licenses in the org after this call.",
      "examples": [
        8
      ]
    }
  },
  "title": "PublicCallLicenseRevokeResponseDto",
  "x-readme-ref-name": "PublicCallLicenseRevokeResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PublicCallLicenseRevokeResponseDto
