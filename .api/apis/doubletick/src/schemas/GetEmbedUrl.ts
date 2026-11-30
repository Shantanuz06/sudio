const GetEmbedUrl = {
  "response": {
    "200": {
      "type": "object",
      "properties": {
        "url": {
          "type": "string",
          "description": "Full embed URL. Use directly as the src of an iframe.",
          "examples": [
            "https://web.doubletick.io/embed/conversations/intg_xxx/customer_xxx?showChatListPanel=false&showCustomerDetails=false&showSidebar=false"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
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
            "phone must be a valid phone number"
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
            "No connected WhatsApp integration found"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default GetEmbedUrl
