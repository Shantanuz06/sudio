import PublicTemplateMigrationFailedTemplateDto from './PublicTemplateMigrationFailedTemplateDto.js';

const PublicTemplateMigrationStatusResponseDto = {
  "type": "object",
  "properties": {
    "operationId": {
      "type": "string",
      "examples": [
        "operation_Xk3PqL9vZa"
      ]
    },
    "status": {
      "type": "string",
      "enum": [
        "QUEUED",
        "IN_PROGRESS",
        "COMPLETE",
        "FAILED"
      ],
      "examples": [
        "COMPLETE"
      ],
      "description": "`QUEUED` `IN_PROGRESS` `COMPLETE` `FAILED`"
    },
    "phase": {
      "type": "string",
      "enum": [
        "MIGRATING",
        "SYNCING",
        "DONE"
      ],
      "examples": [
        "DONE"
      ],
      "description": "`MIGRATING` `SYNCING` `DONE`"
    },
    "eligible": {
      "type": "number",
      "description": "Templates sent to Meta",
      "examples": [
        95
      ]
    },
    "alreadyInDestination": {
      "type": "number",
      "examples": [
        15
      ]
    },
    "migratedCount": {
      "type": "number",
      "examples": [
        93
      ]
    },
    "failedCount": {
      "type": "number",
      "examples": [
        2
      ]
    },
    "syncError": {
      "type": "boolean",
      "examples": [
        false
      ]
    },
    "failedMessage": {
      "type": [
        "string",
        "null"
      ]
    },
    "failed": {
      "type": "array",
      "items": PublicTemplateMigrationFailedTemplateDto,
      "description": "Templates Meta did not copy, with its reason. Filled once the migration finishes; failedCount is live."
    }
  },
  "required": [
    "operationId",
    "status",
    "phase",
    "eligible",
    "alreadyInDestination",
    "migratedCount",
    "failedCount",
    "syncError",
    "failedMessage",
    "failed"
  ],
  "title": "PublicTemplateMigrationStatusResponseDto",
  "x-readme-ref-name": "PublicTemplateMigrationStatusResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PublicTemplateMigrationStatusResponseDto
