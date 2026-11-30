const ClearChatMessagesBodyDtoV2 = {
  "type": "object",
  "properties": {
    "to": {
      "type": "string",
      "examples": [
        "919999999999"
      ]
    },
    "from": {
      "type": "string",
      "examples": [
        "919999999999"
      ]
    }
  },
  "required": [
    "to",
    "from"
  ],
  "title": "ClearChatMessagesBodyDtoV2",
  "x-readme-ref-name": "ClearChatMessagesBodyDtoV2",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default ClearChatMessagesBodyDtoV2
