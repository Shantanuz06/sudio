const DeregisterWebhooksDtoV2 = {
  "type": "object",
  "properties": {
    "webhookId": {
      "type": "string",
      "description": "The unique identifier of the webhook to be deregistered"
    }
  },
  "required": [
    "webhookId"
  ],
  "title": "DeregisterWebhooksDtoV2",
  "x-readme-ref-name": "DeregisterWebhooksDtoV2",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default DeregisterWebhooksDtoV2
