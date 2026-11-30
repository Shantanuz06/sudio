import CustomFieldDto from './CustomFieldDto.js';

const AssignCustomFieldsChatTagsToCustomerDto = {
  "type": "object",
  "properties": {
    "phone": {
      "type": "string",
      "description": "Customer Phone Number with country code. Example, 919876543210. Required for WhatsApp.",
      "examples": [
        "919876543210"
      ]
    },
    "tags": {
      "description": "Array of tags to be assigned",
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
      "description": "Array of custom fields to be assigned",
      "type": "array",
      "items": CustomFieldDto
    },
    "name": {
      "type": "string",
      "description": "Customer Name",
      "examples": [
        "John Doe"
      ]
    },
    "optIn": {
      "type": "boolean",
      "description": "Opt in status of the customer",
      "examples": [
        true
      ]
    },
    "agentPhone": {
      "type": "string",
      "description": "Agent Phone Number with country code (null if unassigned)",
      "examples": [
        "919876543210"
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
  "title": "AssignCustomFieldsChatTagsToCustomerDto",
  "x-readme-ref-name": "AssignCustomFieldsChatTagsToCustomerDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default AssignCustomFieldsChatTagsToCustomerDto
