const DeleteQuickReplyV2 = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "shortcut": {
            "type": "string",
            "examples": [
              "welcome"
            ]
          }
        },
        "required": [
          "shortcut"
        ]
      }
    ]
  }
} as const;
export default DeleteQuickReplyV2
