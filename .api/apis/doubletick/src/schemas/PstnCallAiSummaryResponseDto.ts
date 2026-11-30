const PstnCallAiSummaryResponseDto = {
  "type": "object",
  "properties": {
    "callId": {
      "type": "string",
      "examples": [
        "CALL-1790000000000-a1b2c3"
      ]
    },
    "channel": {
      "type": "string",
      "enum": [
        "PSTN",
        "WHATSAPP"
      ],
      "description": "PSTN or WHATSAPP.\n\n`PSTN` `WHATSAPP`",
      "examples": [
        "PSTN"
      ]
    },
    "callType": {
      "type": "string",
      "enum": [
        "AI_BOT",
        "AGENT"
      ],
      "description": "AI_BOT or AGENT.\n\n`AI_BOT` `AGENT`",
      "examples": [
        "AI_BOT"
      ]
    },
    "direction": {
      "type": "string",
      "enum": [
        "INBOUND",
        "OUTBOUND"
      ],
      "description": "INBOUND or OUTBOUND.\n\n`INBOUND` `OUTBOUND`",
      "examples": [
        "OUTBOUND"
      ]
    },
    "from": {
      "type": "string",
      "description": "Your PSTN or WhatsApp business number.",
      "examples": [
        "+919999999998"
      ]
    },
    "to": {
      "type": "string",
      "description": "The customer's number.",
      "examples": [
        "+15551230000"
      ]
    },
    "channelNumber": {
      "type": "string",
      "description": "Same as `from`.",
      "examples": [
        "+919999999998"
      ]
    },
    "customerNumber": {
      "type": "string",
      "description": "Same as `to`.",
      "examples": [
        "+15551230000"
      ]
    },
    "agentNumber": {
      "type": "string",
      "description": "Number of the team member who handled or started the call.",
      "examples": [
        "+919999999997"
      ]
    },
    "callStartTime": {
      "type": [
        "string",
        "null"
      ],
      "format": "date-time",
      "description": "When the call started.",
      "examples": [
        "2026-09-18T10:00:00.000Z"
      ]
    },
    "callEndTime": {
      "type": [
        "string",
        "null"
      ],
      "format": "date-time",
      "description": "When the call ended.",
      "examples": [
        "2026-09-18T10:08:42.000Z"
      ]
    },
    "summary": {
      "type": "object",
      "properties": {
        "recap": {
          "type": "string",
          "description": "Short summary of the call.",
          "examples": [
            "The AI agent called the customer to confirm their appointment scheduled for September 20th. The customer confirmed attendance and requested a reminder the day before."
          ]
        },
        "keyPoints": {
          "type": "array",
          "description": "Key points discussed in the call.",
          "items": {
            "type": "string"
          },
          "examples": [
            "Appointment confirmed for September 20th",
            "Customer requested a reminder call on September 19th"
          ]
        },
        "nextSteps": {
          "type": "array",
          "description": "Follow-ups mentioned in the call.",
          "items": {
            "type": "string"
          },
          "examples": [
            "Schedule a reminder call for September 19th"
          ]
        }
      }
    }
  },
  "title": "PstnCallAiSummaryResponseDto",
  "x-readme-ref-name": "PstnCallAiSummaryResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default PstnCallAiSummaryResponseDto
