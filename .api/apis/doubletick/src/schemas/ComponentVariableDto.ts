const ComponentVariableDto = {
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Name of the variable present in the text",
      "examples": [
        "variable_1"
      ]
    },
    "mediaUrl": {
      "type": "string",
      "description": "Present only if type is IMAGE/VIDEO/DOCUMENT",
      "examples": [
        "https://placeholder.com/150"
      ]
    },
    "fileName": {
      "type": "string",
      "description": "The filename of the document (Present only if type is DOCUMENT)",
      "examples": [
        "Example File Name"
      ]
    }
  },
  "title": "ComponentVariableDto",
  "x-readme-ref-name": "ComponentVariableDto"
} as const;
export default ComponentVariableDto
