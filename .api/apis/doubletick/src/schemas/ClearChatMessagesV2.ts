const ClearChatMessagesV2 = {
  "response": {
    "200": {
      "type": "object",
      "properties": {
        "success": {
          "type": "boolean",
          "examples": [
            true
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Added in queue for deletion."
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default ClearChatMessagesV2
