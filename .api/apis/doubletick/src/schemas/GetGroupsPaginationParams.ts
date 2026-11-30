const GetGroupsPaginationParams = {
  "description": "Pagination parameters",
  "type": "object",
  "title": "GetGroupsPaginationParams",
  "x-readme-ref-name": "GetGroupsPaginationParams",
  "properties": {
    "afterGroupId": {
      "type": "string",
      "description": "Group ID after which the groups are to be fetched",
      "examples": [
        "group_id"
      ]
    },
    "afterGroupName": {
      "type": "string",
      "description": "Group name after which the groups are to be fetched",
      "examples": [
        "group_name"
      ]
    },
    "afterDateCreated": {
      "type": "string",
      "description": "Group date created after which the groups are to be fetched",
      "examples": [
        "2020-01-01T00:00:00.000Z"
      ]
    }
  }
} as const;
export default GetGroupsPaginationParams
