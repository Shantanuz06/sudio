const UnassignTeamMemberChatDto = {
  "type": "object",
  "properties": {
    "customerPhoneNumber": {
      "description": "Phone number of customer (required if groupId is not provided)",
      "type": "string",
      "minLength": 7,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "919999999999"
      ]
    },
    "groupId": {
      "description": "GroupId of the WA group (required if customerPhoneNumber is not provided)",
      "type": "string",
      "examples": [
        "grp_1234"
      ]
    },
    "wabaNumber": {
      "description": "WhatsApp Business Account number (only applicable when customerPhoneNumber is used)",
      "type": "string",
      "minLength": 7,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "919999999999"
      ]
    }
  },
  "title": "UnassignTeamMemberChatDto",
  "x-readme-ref-name": "UnassignTeamMemberChatDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default UnassignTeamMemberChatDto
