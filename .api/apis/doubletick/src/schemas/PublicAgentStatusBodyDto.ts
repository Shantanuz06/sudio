const PublicAgentStatusBodyDto = {
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "ONLINE",
        "OFFLINE"
      ],
      "description": "Target availability for the resolved user."
    },
    "phone": {
      "type": "string",
      "description": "Agent phone number; matched digit-only against `User.phone` for a user in `UserOrganization` for this org.",
      "examples": [
        "919999999999"
      ]
    }
  },
  "required": [
    "status",
    "phone"
  ],
  "title": "PublicAgentStatusBodyDto",
  "x-readme-ref-name": "PublicAgentStatusBodyDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PublicAgentStatusBodyDto
