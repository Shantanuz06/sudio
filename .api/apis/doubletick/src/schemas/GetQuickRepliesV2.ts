const GetQuickRepliesV2 = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "accessTo": {
            "type": "string",
            "examples": [
              "everyone"
            ]
          },
          "searchTerm": {
            "type": "string",
            "examples": [
              "welcome"
            ]
          },
          "lastQuickReplyDate": {
            "type": "string",
            "format": "date-time",
            "examples": [
              "2026-04-08T10:00:00.000Z"
            ]
          }
        }
      }
    ]
  }
} as const;
export default GetQuickRepliesV2
