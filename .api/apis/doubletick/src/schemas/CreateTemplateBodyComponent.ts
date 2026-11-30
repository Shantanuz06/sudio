const CreateTemplateBodyComponent = {
  "description": "Body Component",
  "type": "object",
  "required": [
    "text"
  ],
  "title": "CreateTemplateBodyComponent",
  "x-readme-ref-name": "CreateTemplateBodyComponent",
  "properties": {
    "text": {
      "type": "string",
      "description": "Body Text",
      "maxLength": 1024,
      "examples": [
        "Sample Body"
      ]
    },
    "example": {
      "type": "object",
      "description": "Body Variable Example (Present only if text contains variable)",
      "additionalProperties": {
        "type": "string"
      }
    }
  }
} as const;
export default CreateTemplateBodyComponent
