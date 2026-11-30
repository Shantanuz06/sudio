const PublicWebhook = {
  "type": "object",
  "properties": {
    "wabaNumber": {
      "type": "string",
      "description": "The WABA (WhatsApp Business Account) number associated with the webhook",
      "examples": [
        "+919999999999"
      ]
    },
    "webhookEventType": {
      "type": "string",
      "description": "The type of event that triggers the webhook\n\n`MESSAGE_RECEIVED` `MESSAGE_STATUS_UPDATE` `CHAT_ASSIGNED_TO_AGENT` `ASSIGNED_AGENT_STATUS_CHANGED` `CHAT_UNASSIGNED` `UPDATE_CUSTOMER_CUSTOM_FIELD` `WIDGET_LEAD_RECEIVED` `VERIFIED_WIDGET_LEAD_RECEIVED` `NEW_LEAD` `RAW_CLOUD_API_WEBHOOK` `CLOSE_CONVERSATION` `TEMPLATE_UPDATE` `ADD_TAG` `REMOVE_TAG` `CALL_TO_WHATSAPP_MESSAGE_RECEIVED` `CALL_PERMISSION_REPLY_RECEIVED` `CONVERSATION_OPENED` `CUSTOMER_BUSINESS_CHAT_OPEN` `REFERRAL_RECEIVED` `POST_CALL_DISPOSITION` `CALL_INCOMING_INITIATED` `CALL_OUTGOING_INITIATED` `CALL_ACCEPTED` `CALL_ENDED` `CALL_REJECTED` `CALL_MISSED` `CALL_NOT_PICKED` `STANDBY_MESSAGE_RECEIVED` `MESSAGING_HANDOVER`",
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
      ],
      "examples": [
        "MESSAGE_RECEIVED"
      ]
    }
  },
  "required": [
    "wabaNumber",
    "webhookEventType"
  ],
  "title": "PublicWebhook",
  "x-readme-ref-name": "PublicWebhook"
} as const;
export default PublicWebhook
