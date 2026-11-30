const PublicTemplateMigrationPreviewResponseDto = {
  "type": "object",
  "properties": {
    "totalSourceTemplates": {
      "type": "number",
      "examples": [
        120
      ]
    },
    "eligible": {
      "type": "number",
      "description": "Source templates Meta can copy, including ones the destination already has",
      "examples": [
        110
      ]
    },
    "skippedNotApproved": {
      "type": "number",
      "examples": [
        8
      ]
    },
    "skippedLowQuality": {
      "type": "number",
      "examples": [
        2
      ]
    },
    "alreadyInDestination": {
      "type": [
        "number",
        "null"
      ],
      "description": "Eligible templates the destination already has; null when its templates couldn't be read",
      "examples": [
        15
      ]
    }
  },
  "required": [
    "totalSourceTemplates",
    "eligible",
    "skippedNotApproved",
    "skippedLowQuality",
    "alreadyInDestination"
  ],
  "title": "PublicTemplateMigrationPreviewResponseDto",
  "x-readme-ref-name": "PublicTemplateMigrationPreviewResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PublicTemplateMigrationPreviewResponseDto
