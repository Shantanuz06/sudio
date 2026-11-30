const PublicChatCollaboratorsAddRemoveResponseDto = {
  "type": "object",
  "properties": {
    "success": {
      "type": "array",
      "description": "Inputs that resolved to a team member (phone + display name).",
      "items": {
        "type": "object",
        "properties": {
          "number": {
            "type": "string",
            "examples": [
              "+919999999999"
            ]
          },
          "name": {
            "type": [
              "string",
              "null"
            ],
            "examples": [
              "Agent Name"
            ]
          }
        }
      }
    },
    "failed": {
      "type": "array",
      "description": "Inputs that did not resolve to an org team member (empty number, or no matching User.phone).",
      "items": {
        "type": "object",
        "properties": {
          "number": {
            "type": "string",
            "examples": [
              "9999999999"
            ]
          }
        }
      }
    }
  },
  "title": "PublicChatCollaboratorsAddRemoveResponseDto",
  "x-readme-ref-name": "PublicChatCollaboratorsAddRemoveResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PublicChatCollaboratorsAddRemoveResponseDto
