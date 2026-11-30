const RemoveTagsAndCustomFieldsFromWaGroupDto = {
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
      "description": "Array of tags to remove from the group chat",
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
      "description": "Array of custom field names to remove from the group",
      "items": {
        "type": "string"
      },
      "examples": [
        "custom field 1",
        "custom field 2"
      ]
    },
    "shouldCreateChatLog": {
      "type": "boolean",
      "description": "Whether to create a chat log entry for this removal",
      "default": true,
      "examples": [
        true
      ]
    }
  },
  "required": [
    "groupId"
  ],
  "title": "RemoveTagsAndCustomFieldsFromWaGroupDto",
  "x-readme-ref-name": "RemoveTagsAndCustomFieldsFromWaGroupDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default RemoveTagsAndCustomFieldsFromWaGroupDto
