const RemoveTagsAndCustomFieldsFromWaGroupResponseDto = {
  "type": "object",
  "properties": {
    "tags": {
      "description": "Tags removal result",
      "type": "object",
      "properties": {
        "removed": {
          "type": "array",
          "items": {
            "type": "string",
            "examples": [
              "tag1"
            ]
          },
          "description": "Tags successfully removed"
        },
        "errored": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "tag": {
                "type": "string",
                "examples": [
                  "tag2"
                ]
              },
              "error": {
                "type": "string",
                "examples": [
                  "Tag not found"
                ]
              }
            }
          },
          "description": "Tags that could not be removed"
        }
      }
    },
    "customFields": {
      "description": "Custom fields removal result",
      "type": "object",
      "properties": {
        "removed": {
          "type": "array",
          "items": {
            "type": "string",
            "examples": [
              "field name"
            ]
          },
          "description": "Custom fields successfully removed"
        },
        "errored": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "customField": {
                "type": "string",
                "examples": [
                  "other field"
                ]
              },
              "error": {
                "type": "string",
                "examples": [
                  "Field not found"
                ]
              }
            }
          },
          "description": "Custom fields that could not be removed"
        }
      }
    }
  },
  "title": "RemoveTagsAndCustomFieldsFromWaGroupResponseDto",
  "x-readme-ref-name": "RemoveTagsAndCustomFieldsFromWaGroupResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default RemoveTagsAndCustomFieldsFromWaGroupResponseDto
