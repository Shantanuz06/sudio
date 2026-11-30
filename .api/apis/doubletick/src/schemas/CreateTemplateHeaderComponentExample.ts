const CreateTemplateHeaderComponentExample = {
  "description": "Header Example (add link only if format is Media type or add variable and their values if format is TEXT and text contains variable)",
  "type": "object",
  "title": "CreateTemplateHeaderComponentExample",
  "x-readme-ref-name": "CreateTemplateHeaderComponentExample",
  "additionalProperties": {
    "type": "string"
  },
  "properties": {
    "link": {
      "type": "string",
      "description": "Header Example Media Url (Present only if format is IMAGE/VIDEO/DOCUMENT)"
    }
  }
} as const;
export default CreateTemplateHeaderComponentExample
