const AssignCustomFieldsChatTagsToWaGroupDto = {
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string",
      "description": "WhatsApp group ID (client custom group ID)",
      "examples": [
        "grp_AbCdEf1234"
      ]
    },
    "tags": {
      "type": "array",
      "description": "Array of tags to assign to the group chat",
      "items": {
        "type": "string"
      },
      "examples": [
        "tag1",
        "tag2"
      ]
    },
    "customFields": {
      "type": "array",
      "description": "Array of chat-level custom fields to assign to the group",
      "items": {
        "type": "object",
        "properties": {
          "name": {
            "type": "string",
            "description": "Custom field name",
            "examples": [
              "field name"
            ]
          },
          "value": {
            "type": "string",
            "description": "Custom field value",
            "examples": [
              "value"
            ]
          },
          "values": {
            "type": "array",
            "description": "Array of values for multi-select type custom field",
            "items": {
              "type": "string"
            },
            "examples": [
              "value1",
              "value2"
            ]
          }
        },
        "required": [
          "name"
        ]
      }
    }
  },
  "required": [
    "groupId"
  ],
  "title": "AssignCustomFieldsChatTagsToWaGroupDto",
  "x-readme-ref-name": "AssignCustomFieldsChatTagsToWaGroupDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default AssignCustomFieldsChatTagsToWaGroupDto
