const AssignTeamMemberCustomerDto = {
  "type": "object",
  "properties": {
    "customerPhoneNumber": {
      "description": "Phone number of customer. Required for WhatsApp.",
      "type": "string",
      "minLength": 7,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "917838849957"
      ]
    },
    "assignedUserPhoneNumber": {
      "description": "Phone number of user",
      "type": "string",
      "minLength": 7,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "917838849957"
      ]
    },
    "wabaNumber": {
      "type": "string",
      "description": "Integration Waba Number with country code. Required for WhatsApp.",
      "minLength": 7,
      "maxLength": 15,
      "format": "phone",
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
      "description": "With `channelType` `INSTAGRAM`: the customer's Instagram username, without the `@`. Required for Instagram.",
      "examples": [
        "jane.doe"
      ]
    },
    "channelHandle": {
      "type": "string",
      "description": "With `channelType` `INSTAGRAM`: your connected Instagram account's username, without the `@`. Required for Instagram.",
      "examples": [
        "acme.store"
      ]
    }
  },
  "required": [
    "assignedUserPhoneNumber"
  ],
  "title": "AssignTeamMemberCustomerDto",
  "x-readme-ref-name": "AssignTeamMemberCustomerDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default AssignTeamMemberCustomerDto
