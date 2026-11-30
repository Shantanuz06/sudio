const UpdateChannelDetails = {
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
            "Provide either logo or logoUrl, not both"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Bad Request"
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
            "Invalid public api key"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Unauthorized"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "403": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            403
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "You do not have access to this channel"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Forbidden"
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
            "Integration not found"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Not Found"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "409": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            409
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Integration is not connected"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Conflict"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "422": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            422
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Logo must be a JPG or PNG image (square, max 640x640, max 800KB)"
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Unprocessable Entity"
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
            "This channel was already updated in the last hour. Please try again after an hour."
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
export default UpdateChannelDetails
