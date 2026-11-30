const ListNotes = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "groupId": {
            "type": "string",
            "examples": [
              "grp_AbCdEf1234"
            ],
            "description": "The groupId of the WA Group. Use this instead of `to`/`from` when listing notes for a group chat."
          },
          "from": {
            "type": "string",
            "minLength": 10,
            "maxLength": 15,
            "format": "phone",
            "examples": [
              "+919999999999"
            ],
            "description": "The WABA phone number with country code. Required when not using groupId."
          },
          "to": {
            "type": "string",
            "minLength": 10,
            "maxLength": 15,
            "format": "phone",
            "examples": [
              "+919999999999"
            ],
            "description": "The customer phone number with country code. Required when not using groupId."
          },
          "limit": {
            "type": "number",
            "examples": [
              30
            ],
            "description": "Maximum number of notes to return (default 30, max 100)"
          },
          "lastNoteId": {
            "type": "string",
            "examples": [
              "uuid-v4"
            ],
            "description": "Cursor: ID of the last note from the previous page for pagination"
          },
          "lastNoteDate": {
            "type": "string",
            "format": "date-time",
            "examples": [
              "2026-01-28T10:23:45.123Z"
            ],
            "description": "Cursor: timestamp of the last note from the previous page for pagination"
          }
        }
      }
    ]
  },
  "response": {
    "400": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            400
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Bad Request"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Error Text"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "401": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            401
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Unauthorized"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "404": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            404
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Chat not found for customer +919999999999 and WABA +919999999998"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "429": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            429
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Too Many Requests: Rate Limit Exceeded"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Too Many Requests"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default ListNotes
