const WaGroupAiSummaryResponseDto = {
  "type": "object",
  "properties": {
    "summaryId": {
      "type": "string",
      "format": "uuid",
      "description": "Stays the same for this chat and date range.",
      "examples": [
        "3f2a9c1e-5b7d-4e8a-9c2f-1a2b3c4d5e6f"
      ]
    },
    "generatedAt": {
      "type": "string",
      "format": "date-time",
      "description": "When the summary was generated.",
      "examples": [
        "2026-06-22T09:30:00.000Z"
      ]
    },
    "startDate": {
      "type": "string",
      "format": "date-time",
      "examples": [
        "2026-06-15T00:00:00.000Z"
      ]
    },
    "endDate": {
      "type": "string",
      "format": "date-time",
      "examples": [
        "2026-06-21T23:59:59.999Z"
      ]
    },
    "chatType": {
      "type": "string",
      "examples": [
        "WA_GROUP"
      ]
    },
    "groupName": {
      "type": "string",
      "examples": [
        "VIP Support"
      ]
    },
    "memberCount": {
      "type": "integer",
      "description": "Number of members who sent a message in the range.",
      "examples": [
        2
      ]
    },
    "members": {
      "type": "array",
      "description": "Members who sent a message in the range.",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "examples": [
              "cust_a1b2c3"
            ]
          },
          "name": {
            "type": "string",
            "examples": [
              "John Doe"
            ]
          },
          "customerNumber": {
            "type": [
              "string",
              "null"
            ],
            "description": "The member's WhatsApp number.",
            "examples": [
              "15551230000"
            ]
          }
        }
      }
    },
    "chatMessagesCount": {
      "type": "integer",
      "description": "Messages included in the summary (calls excluded).",
      "examples": [
        61
      ]
    },
    "callsCount": {
      "type": "integer",
      "description": "Calls included in the summary.",
      "examples": [
        0
      ]
    },
    "summaries": {
      "type": "array",
      "description": "Up to 3 topics. Empty when there is nothing to summarize.",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "format": "uuid",
            "description": "Unique topic ID within your organization.",
            "examples": [
              "0192f3c4-7b1e-7c2a-9d3e-5f6a7b8c9d0e"
            ]
          },
          "title": {
            "type": "string",
            "description": "Short, sentence-case title of the topic (at most 7 words).",
            "examples": [
              "Launch checklist coordinated"
            ]
          },
          "description": {
            "type": "string",
            "description": "Short summary of the topic.",
            "examples": [
              "Members coordinated the go-live checklist; two blockers were raised and resolved, and the final launch time was confirmed for Friday morning."
            ]
          }
        }
      }
    }
  },
  "title": "WaGroupAiSummaryResponseDto",
  "x-readme-ref-name": "WaGroupAiSummaryResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default WaGroupAiSummaryResponseDto
