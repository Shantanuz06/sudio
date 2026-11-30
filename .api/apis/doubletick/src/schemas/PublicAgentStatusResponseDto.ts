const PublicAgentStatusResponseDto = {
  "type": "object",
  "properties": {
    "success": {
      "type": "boolean",
      "examples": [
        true
      ]
    },
    "previousStatus": {
      "type": [
        "string",
        "null"
      ],
      "description": "Prior UserOrganization.status before this update (if any)."
    }
  },
  "required": [
    "success"
  ],
  "title": "PublicAgentStatusResponseDto",
  "x-readme-ref-name": "PublicAgentStatusResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PublicAgentStatusResponseDto
