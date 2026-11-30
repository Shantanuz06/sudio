const AssignTeamMemberChatDto = {
  "type": "object",
  "properties": {
    "customerPhoneNumber": {
      "description": "Phone number of customer (required if groupId is not provided)",
      "type": "string",
      "minLength": 7,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "917838849957"
      ]
    },
    "groupId": {
      "description": "GroupId of the WA group (required if customerPhoneNumber is not provided)",
      "type": "string",
      "examples": [
        "grp_1234"
      ]
    },
    "assignedUserPhoneNumber": {
      "description": "Phone number of the agent to assign",
      "type": "string",
      "minLength": 7,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "917838849957"
      ]
    },
    "reassign": {
      "description": "Boolean to assign user even if chat is already assigned",
      "type": "boolean",
      "format": "boolean",
      "examples": [
        "true"
      ]
    },
    "wabaNumber": {
      "type": "string",
      "description": "Integration Waba Number with country code (only applicable when customerPhoneNumber is used)",
      "minLength": 7,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "919876543210"
      ]
    }
  },
  "required": [
    "assignedUserPhoneNumber"
  ],
  "title": "AssignTeamMemberChatDto",
  "x-readme-ref-name": "AssignTeamMemberChatDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default AssignTeamMemberChatDto
