const ChatAiSummaryResponseDto = {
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
        "INDIVIDUAL"
      ]
    },
    "chatMessagesCount": {
      "type": "integer",
      "description": "Messages included in the summary (calls excluded).",
      "examples": [
        34
      ]
    },
    "callsCount": {
      "type": "integer",
      "description": "Calls included in the summary.",
      "examples": [
        1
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
              "Order shipment delay reported"
            ]
          },
          "description": {
            "type": "string",
            "description": "Short summary of the topic.",
            "examples": [
              "Reported that order #4821 had not shipped and asked for an update. The agent confirmed a two-day delay and shared a revised delivery date of 23 Jun, which was accepted."
            ]
          }
        }
      }
    }
  },
  "title": "ChatAiSummaryResponseDto",
  "x-readme-ref-name": "ChatAiSummaryResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default ChatAiSummaryResponseDto
