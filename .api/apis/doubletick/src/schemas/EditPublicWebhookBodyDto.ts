const EditPublicWebhookBodyDto = {
  "type": "object",
  "properties": {
    "url": {
      "type": "string",
      "format": "uri",
      "description": "URL of the webhook",
      "examples": [
        "https://example.com/webhook"
      ]
    },
    "method": {
      "type": "string",
      "description": "HTTP method used for the webhook",
      "enum": [
        "GET",
        "POST",
        "PUT",
        "DELETE",
        "PATCH",
        "HEAD"
      ],
      "examples": [
        "POST"
      ]
    },
    "headers": {
      "type": "object",
      "description": "Custom headers to be sent with the webhook",
      "additionalProperties": true
    },
    "body": {
      "type": "object",
      "description": "Payload to be sent with the webhook",
      "additionalProperties": true
    },
    "query": {
      "type": "object",
      "description": "Query parameters to be included in the webhook URL",
      "additionalProperties": true
    },
    "bodyFormat": {
      "type": "string",
      "description": "Format of the body content",
      "enum": [
        "JSON",
        "FORM_DATA"
      ],
      "examples": [
        "JSON"
      ]
    },
    "authorization": {
      "type": "object",
      "description": "Authorization details for the webhook",
      "properties": {
        "type": {
          "type": "string",
          "description": "The type of authorization used for the webhook",
          "enum": [
            "BASIC",
            "BEARER"
          ],
          "examples": [
            "BEARER"
          ]
        },
        "payload": {
          "type": "string",
          "description": "The authorization payload, such as a token or credentials",
          "examples": [
            "some-secure-token"
          ]
        }
      },
      "required": [
        "type",
        "payload"
      ]
    },
    "webhookEvents": {
      "type": "array",
      "description": "Events that trigger the webhook",
      "items": {
        "type": "string",
        "enum": [
          "MESSAGE_RECEIVED",
          "MESSAGE_STATUS_UPDATE",
          "CHAT_ASSIGNED_TO_AGENT",
          "ASSIGNED_AGENT_STATUS_CHANGED",
          "CHAT_UNASSIGNED",
          "UPDATE_CUSTOMER_CUSTOM_FIELD",
          "WIDGET_LEAD_RECEIVED",
          "VERIFIED_WIDGET_LEAD_RECEIVED",
          "NEW_LEAD",
          "RAW_CLOUD_API_WEBHOOK",
          "CLOSE_CONVERSATION",
          "TEMPLATE_UPDATE",
          "ADD_TAG",
          "REMOVE_TAG",
          "CALL_TO_WHATSAPP_MESSAGE_RECEIVED",
          "CALL_PERMISSION_REPLY_RECEIVED",
          "CONVERSATION_OPENED",
          "CUSTOMER_BUSINESS_CHAT_OPEN",
          "REFERRAL_RECEIVED",
          "CUSTOMER_NOTE_CREATED",
          "CUSTOMER_NOTE_UPDATED",
          "CUSTOMER_NOTE_DELETED",
          "POST_CALL_DISPOSITION",
          "CALL_INCOMING_INITIATED",
          "CALL_OUTGOING_INITIATED",
          "CALL_ACCEPTED",
          "CALL_ENDED",
          "CALL_REJECTED",
          "CALL_MISSED",
          "CALL_NOT_PICKED",
          "STANDBY_MESSAGE_RECEIVED",
          "MESSAGING_HANDOVER"
        ]
      },
      "examples": [
        "MESSAGE_RECEIVED",
        "CLOSE_CONVERSATION"
      ]
    },
    "retryOnTimeout": {
      "type": "boolean",
      "description": "Retry the webhook call on timeout"
    },
    "name": {
      "type": "string",
      "description": "Name of the webhook"
    },
    "wabaNumbers": {
      "type": "array",
      "description": "List of WABA numbers associated with the webhook",
      "items": {
        "type": "string",
        "minLength": 10,
        "maxLength": 15,
        "format": "phone",
        "examples": [
          "+919999999999"
        ]
      }
    }
  },
  "required": [
    "url",
    "method",
    "webhookEvents",
    "name",
    "wabaNumbers"
  ],
  "title": "EditPublicWebhookBodyDto",
  "x-readme-ref-name": "EditPublicWebhookBodyDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default EditPublicWebhookBodyDto
