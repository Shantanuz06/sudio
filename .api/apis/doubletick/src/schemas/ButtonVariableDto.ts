const ButtonVariableDto = {
  "type": "object",
  "properties": {
    "parameter": {
      "type": "string",
      "examples": [
        "some-url-path"
      ]
    }
  },
  "required": [
    "parameter"
  ],
  "title": "ButtonVariableDto",
  "x-readme-ref-name": "ButtonVariableDto"
} as const;
export default ButtonVariableDto
