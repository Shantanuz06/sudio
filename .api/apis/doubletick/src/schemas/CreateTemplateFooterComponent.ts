const CreateTemplateFooterComponent = {
  "description": "Footer Component",
  "type": "object",
  "required": [
    "text"
  ],
  "title": "CreateTemplateFooterComponent",
  "x-readme-ref-name": "CreateTemplateFooterComponent",
  "properties": {
    "text": {
      "type": "string",
      "description": "Footer Text",
      "maxLength": 60,
      "examples": [
        "Footer Text"
      ]
    }
  }
} as const;
export default CreateTemplateFooterComponent
