const GetTemplateMigrationStatus = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "operationId": {
            "type": "string",
            "examples": [
              "operation_Xk3PqL9vZa"
            ]
          }
        },
        "required": [
          "operationId"
        ]
      }
    ]
  },
  "response": {
    "401": {
      "type": "object",
      "additionalProperties": true,
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "403": {
      "type": "object",
      "additionalProperties": true,
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "404": {
      "type": "object",
      "additionalProperties": true,
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "429": {
      "type": "object",
      "additionalProperties": true,
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default GetTemplateMigrationStatus
