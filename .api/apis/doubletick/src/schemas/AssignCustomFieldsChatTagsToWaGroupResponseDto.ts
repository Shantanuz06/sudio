const AssignCustomFieldsChatTagsToWaGroupResponseDto = {
  "type": "object",
  "properties": {
    "tags": {
      "description": "Tags assignment result",
      "type": "object",
      "properties": {
        "added": {
          "type": "array",
          "items": {
            "type": "string",
            "examples": [
              "tag1"
            ]
          },
          "description": "Tags successfully assigned"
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
          "description": "Tags that could not be assigned"
        }
      }
    },
    "customFields": {
      "description": "Custom fields assignment result",
      "type": "object",
      "properties": {
        "added": {
          "type": "array",
          "items": {
            "type": "string",
            "examples": [
              "field name"
            ]
          },
          "description": "Custom fields successfully assigned"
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
          "description": "Custom fields that could not be assigned"
        }
      }
    }
  },
  "title": "AssignCustomFieldsChatTagsToWaGroupResponseDto",
  "x-readme-ref-name": "AssignCustomFieldsChatTagsToWaGroupResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default AssignCustomFieldsChatTagsToWaGroupResponseDto
