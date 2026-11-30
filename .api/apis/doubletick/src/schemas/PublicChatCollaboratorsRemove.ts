const PublicChatCollaboratorsRemove = {
  "response": {
    "429": {
      "type": "object",
      "properties": {
        "status": {
          "type": "number",
          "examples": [
            429
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Too many requests, please try again later."
          ]
        },
        "reason": {
          "type": "string",
          "examples": [
            "RATE_LIMIT_EXCEEDED"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default PublicChatCollaboratorsRemove
