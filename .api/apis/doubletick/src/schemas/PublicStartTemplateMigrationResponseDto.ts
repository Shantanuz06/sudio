const PublicStartTemplateMigrationResponseDto = {
  "type": "object",
  "properties": {
    "operationId": {
      "type": "string",
      "description": "Pass to Get Template Migration Status",
      "examples": [
        "operation_Xk3PqL9vZa"
      ]
    }
  },
  "required": [
    "operationId"
  ],
  "title": "PublicStartTemplateMigrationResponseDto",
  "x-readme-ref-name": "PublicStartTemplateMigrationResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PublicStartTemplateMigrationResponseDto
