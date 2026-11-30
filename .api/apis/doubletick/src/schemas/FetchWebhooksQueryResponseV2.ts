const FetchWebhooksQueryResponseV2 = {
  "type": "object",
  "properties": {
    "webhookId": {
      "type": "string",
      "description": "The unique identifier of the webhook",
      "examples": [
        "abc123"
      ]
    },
    "url": {
      "type": "string",
      "format": "uri",
      "description": "The URL of the webhook",
      "examples": [
        "https://example.com/webhook"
      ]
    },
    "eventTypes": {
      "type": "array",
      "description": "A list of event types that the webhook listens to",
      "items": {
        "type": "string",
        "examples": [
          "MESSAGE_RECEIVED"
        ]
      },
      "examples": [
        "MESSAGE_RECEIVED",
        "MESSAGE_SENT"
      ]
    },
    "wabaNumbers": {
      "type": "array",
      "description": "A list of WABA Numbers associated with the webhook",
      "items": {
        "type": "string",
        "examples": [
          "+919999999999"
        ]
      },
      "examples": [
        "+919999999999",
        "+918888888888"
      ]
    },
    "integrationCount": {
      "type": "integer",
      "description": "The count of integrations associated with the webhook",
      "examples": [
        2
      ]
    },
    "createdBy": {
      "type": "string",
      "description": "The user who created the webhook",
      "examples": [
        "admin"
      ]
    },
    "name": {
      "type": "string",
      "description": "The name of the webhook",
      "examples": [
        "My Webhook"
      ]
    }
  },
  "required": [
    "webhookId",
    "url",
    "eventTypes",
    "wabaNumbers",
    "integrationCount",
    "createdBy",
    "name"
  ],
  "title": "FetchWebhooksQueryResponseV2",
  "x-readme-ref-name": "FetchWebhooksQueryResponseV2",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default FetchWebhooksQueryResponseV2
