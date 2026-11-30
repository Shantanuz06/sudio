import PublicWebhook from './PublicWebhook.js';

const RegisterPublicWebhookResponseV2 = {
  "type": "object",
  "properties": {
    "validWebhooks": {
      "type": "array",
      "description": "A list of valid webhooks",
      "items": PublicWebhook
    },
    "invalidWebhooks": {
      "type": "array",
      "description": "A list of invalid webhooks",
      "items": PublicWebhook
    },
    "invalidWabaNumbers": {
      "type": "array",
      "description": "A list of invalid WABA numbers",
      "items": {
        "type": "string",
        "examples": [
          "+918888888880"
        ]
      }
    }
  },
  "required": [
    "validWebhooks",
    "invalidWebhooks",
    "invalidWabaNumbers"
  ],
  "title": "RegisterPublicWebhookResponseV2",
  "x-readme-ref-name": "RegisterPublicWebhookResponseV2",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default RegisterPublicWebhookResponseV2
