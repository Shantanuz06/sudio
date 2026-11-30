const GetPaginatedGroupsV2 = {
  "metadata": {
    "allOf": [
      {
        "$schema": "http://json-schema.org/draft-04/schema#",
        "type": "object",
        "properties": {
          "searchQuery": {
            "type": "string",
            "description": "The search query to filter groups",
            "examples": [
              "group name"
            ]
          },
          "orderBy": {
            "type": "string",
            "description": "The field to order the groups by",
            "enum": [
              "NAME",
              "DATE_CREATED"
            ],
            "examples": [
              "NAME"
            ]
          },
          "format": {
            "type": "string",
            "description": "The order format to apply to the groups",
            "enum": [
              "ASCENDING",
              "DESCENDING",
              "ascending",
              "descending"
            ],
            "examples": [
              "ASCENDING"
            ]
          },
          "afterGroupId": {
            "type": "string",
            "description": "The group ID to fetch the groups after",
            "examples": [
              "group_id"
            ]
          },
          "afterGroupName": {
            "type": "string",
            "description": "The group name to fetch the groups after",
            "examples": [
              "group_name"
            ]
          },
          "afterDateCreated": {
            "type": "string",
            "format": "date-time",
            "description": "The group creation date to fetch the groups after",
            "examples": [
              "2020-01-01T00:00:00.000Z"
            ]
          }
        }
      }
    ]
  }
} as const;
export default GetPaginatedGroupsV2
