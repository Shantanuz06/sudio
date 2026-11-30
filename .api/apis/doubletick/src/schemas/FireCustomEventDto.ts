const FireCustomEventDto = {
  "type": "object",
  "properties": {
    "eventName": {
      "type": "string",
      "description": "Name of the custom event to fire. Must match the name of an event already configured for the organization.",
      "minLength": 3,
      "maxLength": 100,
      "examples": [
        "order_placed"
      ]
    },
    "botId": {
      "type": "string",
      "description": "Optional. ID of the bot to associate with this event execution, if applicable — the event can be fired without one."
    },
    "wabaNumber": {
      "type": "string",
      "description": "The WABA number of the WhatsApp integration the event is fired on.",
      "examples": [
        "919999999999"
      ]
    },
    "customerPhoneNumber": {
      "type": "string",
      "description": "The phone number of the customer the event is fired for.",
      "examples": [
        "919999999998"
      ]
    }
  },
  "required": [
    "eventName",
    "wabaNumber",
    "customerPhoneNumber"
  ],
  "title": "FireCustomEventDto",
  "x-readme-ref-name": "FireCustomEventDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default FireCustomEventDto
