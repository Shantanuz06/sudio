const GetGroupResponse = {
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string",
      "description": "Group ID",
      "examples": [
        "group_id"
      ]
    },
    "groupChatId": {
      "type": "string",
      "description": "Group Chat ID",
      "examples": [
        "group_chat_id"
      ]
    },
    "groupChatName": {
      "type": "string",
      "description": "Group chat name",
      "examples": [
        "group_name"
      ]
    },
    "memberCount": {
      "type": "string",
      "description": "Total members in the group",
      "examples": [
        10
      ]
    },
    "canManageGroupAccess": {
      "type": "boolean",
      "description": "Boolean to check if the user can manage group access",
      "examples": [
        true
      ]
    },
    "groupAccessLevel": {
      "type": "string",
      "description": "The level of access the user has to the group\n\n`FULL_ACCESS` `SEND_ONLY_ACCESS` `NO_ACCESS`",
      "enum": [
        "FULL_ACCESS",
        "SEND_ONLY_ACCESS",
        "NO_ACCESS"
      ],
      "examples": [
        "NO_ACCESS"
      ]
    }
  },
  "title": "GetGroupResponse",
  "x-readme-ref-name": "GetGroupResponse"
} as const;
export default GetGroupResponse
