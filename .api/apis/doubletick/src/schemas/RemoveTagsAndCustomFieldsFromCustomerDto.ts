const RemoveTagsAndCustomFieldsFromCustomerDto = {
  "type": "object",
  "properties": {
    "phone": {
      "type": "string",
      "description": "Customer phone number with country code. Required for WhatsApp."
    },
    "tags": {
      "description": "Array of tags to be removed",
      "type": "array",
      "items": {
        "type": "string"
      },
      "examples": [
        "tag1",
        "tag2"
      ]
    },
    "customFields": {
      "description": "Array of customFields to be removed",
      "type": "array",
      "items": {
        "type": "string"
      },
      "examples": [
        "custom field 1",
        "custom field 2"
      ]
    },
    "wabaNumber": {
      "type": "string",
      "description": "Integration Waba Number with country code",
      "examples": [
        "919876543210"
      ]
    },
    "channelType": {
      "type": "string",
      "enum": [
        "WHATSAPP",
        "INSTAGRAM"
      ],
      "description": "`INSTAGRAM` for an Instagram customer. Left out, the customer is on WhatsApp.",
      "examples": [
        "INSTAGRAM"
      ]
    },
    "customerHandle": {
      "type": "string",
      "description": "With `channelType` `INSTAGRAM`: the customer's Instagram username, without the `@`.",
      "examples": [
        "jane.doe"
      ]
    },
    "channelHandle": {
      "type": "string",
      "description": "With `channelType` `INSTAGRAM`: your connected Instagram account's username, without the `@`.",
      "examples": [
        "acme.store"
      ]
    }
  },
  "required": [
    "tags",
    "customFields"
  ],
  "title": "RemoveTagsAndCustomFieldsFromCustomerDto",
  "x-readme-ref-name": "RemoveTagsAndCustomFieldsFromCustomerDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default RemoveTagsAndCustomFieldsFromCustomerDto
