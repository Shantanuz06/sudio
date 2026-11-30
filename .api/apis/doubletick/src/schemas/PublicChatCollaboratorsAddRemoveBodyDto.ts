const PublicChatCollaboratorsAddRemoveBodyDto = {
  "type": "object",
  "properties": {
    "from": {
      "type": "string",
      "description": "WABA / WhatsApp Business number for the integration (matched against Integration.wabaNumber or credentials phone; digits only compared).",
      "examples": [
        "919999999999"
      ]
    },
    "to": {
      "type": "string",
      "description": "Customer phone number (matched against Customer.phoneNumber; digits only compared).",
      "examples": [
        "919999999999"
      ]
    },
    "agentNumbers": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "string"
      },
      "description": "Phone numbers of agents to add or remove. Each must resolve to an org team member via User.phone."
    }
  },
  "required": [
    "from",
    "to",
    "agentNumbers"
  ],
  "title": "PublicChatCollaboratorsAddRemoveBodyDto",
  "x-readme-ref-name": "PublicChatCollaboratorsAddRemoveBodyDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PublicChatCollaboratorsAddRemoveBodyDto
