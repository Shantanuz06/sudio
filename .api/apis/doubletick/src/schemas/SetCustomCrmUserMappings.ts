const SetCustomCrmUserMappings = {
  "body": {
    "type": "object",
    "required": [
      "identifier",
      "mappings"
    ],
    "properties": {
      "identifier": {
        "type": "string",
        "format": "uuid",
        "description": "The Custom CRM integration's identifier, shown in DoubleTick under Settings → Integrations → Custom CRM → View integration details. The same value you pass when minting an embed token.",
        "examples": [
          "3f6c2a9e-8b1d-4e57-a0c4-9d2e7f1b5a63"
        ]
      },
      "mappings": {
        "type": "array",
        "minItems": 1,
        "description": "One entry per CRM user to map. There is no fixed maximum; the request body is capped at 1 MiB, which is roughly 10,000 entries.",
        "items": {
          "type": "object",
          "required": [
            "doubleTickAgentNumber",
            "crmUserId"
          ],
          "properties": {
            "doubleTickAgentNumber": {
              "type": "string",
              "description": "Phone number of the DoubleTick agent this CRM user signs in as. The agent must be an active team member of your organisation (not an AI agent). **Send the country code with a leading +, e.g. `+919812345678` or `+14155550100`.** Spaces and dashes are ignored. Indian numbers also work without the country code (`9812345678`). Numbers from any other country must include their country code: a US number sent as `4155550100` is read as an Indian number and the row fails with `agent_not_found`. A number with no + whose digits can be read both as an Indian number and as a full foreign number is looked up both ways; if the two readings match two different agents, the row fails with `agent_not_found` rather than guessing.",
              "examples": [
                "+919876543210"
              ]
            },
            "crmUserId": {
              "type": "string",
              "maxLength": 255,
              "description": "The user's id in your own CRM, exactly as your List Users API returns it.",
              "examples": [
                "ext_1"
              ]
            }
          }
        }
      }
    },
    "$schema": "http://json-schema.org/draft-04/schema#"
  },
  "response": {
    "200": {
      "type": "object",
      "required": [
        "mapped",
        "failed"
      ],
      "properties": {
        "mapped": {
          "type": "integer",
          "description": "Number of rows mapped successfully."
        },
        "failed": {
          "type": "integer",
          "description": "Number of rows that could not be mapped. Always a full count, even when `failures` is truncated."
        },
        "failureReasons": {
          "type": "object",
          "description": "Full count per reason. Omitted when nothing failed.",
          "additionalProperties": {
            "type": "integer"
          }
        },
        "failures": {
          "type": "array",
          "description": "Per-row detail, capped at 100 entries. Omitted when nothing failed.",
          "items": {
            "type": "object",
            "properties": {
              "index": {
                "type": "integer",
                "description": "Zero-based position of the row in the request's `mappings` array."
              },
              "crmUserId": {
                "type": "string"
              },
              "reason": {
                "type": "string",
                "description": "Why the row was not mapped. Rows are checked in this order and the first failing check is reported.\n\n- `duplicate_crm_user` — this `crmUserId` already appeared earlier in the same request; only the first is used.\n- `invalid_phone_number` — `doubleTickAgentNumber` cannot be read as a phone number.\n- `crm_user_not_found` — your List Users API did not return this `crmUserId`.\n- `agent_not_found` — no active team member of your organisation has this number. Check the country code.\n- `agent_already_mapped` — another of your CRM users already holds this agent (see `ownedByCrmUserId`). One agent can be mapped to only one CRM user.\n\n`duplicate_crm_user` `invalid_phone_number` `crm_user_not_found` `agent_not_found` `agent_already_mapped`",
                "enum": [
                  "duplicate_crm_user",
                  "invalid_phone_number",
                  "crm_user_not_found",
                  "agent_not_found",
                  "agent_already_mapped"
                ]
              },
              "ownedByCrmUserId": {
                "type": "string",
                "description": "Only on `agent_already_mapped`: the CRM user in your own system that currently holds this agent. Unmap that user in the DoubleTick dashboard to free the agent."
              }
            }
          }
        },
        "failuresTruncated": {
          "type": "boolean",
          "description": "True when more than 100 rows failed and `failures` was capped. Omitted when nothing failed."
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "429": {
      "type": "object",
      "properties": {
        "status": {
          "type": "number",
          "examples": [
            429
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Too many requests, please try again later."
          ]
        },
        "reason": {
          "type": "string",
          "examples": [
            "RATE_LIMIT_EXCEEDED"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default SetCustomCrmUserMappings
