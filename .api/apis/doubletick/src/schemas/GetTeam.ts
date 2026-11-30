const GetTeam = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "includeAiAgents": {
            "type": "boolean",
            "description": "Send true to also list your AI agents. Any other value, or none, leaves them out.",
            "default": false,
            "examples": [
              true
            ]
          }
        }
      }
    ]
  },
  "response": {
    "401": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            401
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Unauthorized"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default GetTeam
