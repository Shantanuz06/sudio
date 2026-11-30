const VoiceNoteTranscriptResponseDto = {
  "type": "object",
  "properties": {
    "messageId": {
      "type": "string",
      "format": "uuid",
      "description": "DoubleTick's id of the voice note message.",
      "examples": [
        "beda0d13-f8df-492a-b446-3a7059f86595"
      ]
    },
    "customerPhone": {
      "type": [
        "string",
        "null"
      ],
      "description": "One-to-one chats only (not in a group's answer): the customer's number.",
      "examples": [
        "+919876543210"
      ]
    },
    "groupId": {
      "type": [
        "string",
        "null"
      ],
      "description": "Groups only (not in a one-to-one answer): the group's id, the `groupId` the group webhooks send (your custom group id, else WhatsApp's).",
      "examples": [
        "grp_orders"
      ]
    },
    "dtGroupId": {
      "type": [
        "string",
        "null"
      ],
      "description": "Groups only (not in a one-to-one answer): DoubleTick's id of the group, the `dtGroupId` the group webhooks send.",
      "examples": [
        "wagrp_8f2k1m"
      ]
    },
    "groupName": {
      "type": [
        "string",
        "null"
      ],
      "description": "Groups only (not in a one-to-one answer): the group's name.",
      "examples": [
        "Orders"
      ]
    },
    "senderPhone": {
      "type": [
        "string",
        "null"
      ],
      "description": "Groups only (not in a one-to-one answer): who sent the voice note. A member's number; `null` when the member has no phone number. Your WhatsApp business number when your team or a bot sent it.",
      "examples": [
        "+919811111111"
      ]
    },
    "senderName": {
      "type": [
        "string",
        "null"
      ],
      "description": "Groups only (not in a one-to-one answer): who sent the voice note. The member's name, the team member's name, or the bot's name; `null` when it is not known.",
      "examples": [
        "Asha"
      ]
    },
    "wabaNumber": {
      "type": [
        "string",
        "null"
      ],
      "description": "Your WhatsApp business number the chat is on.",
      "examples": [
        "+918888888888"
      ]
    },
    "direction": {
      "type": "string",
      "enum": [
        "INCOMING",
        "OUTGOING"
      ],
      "description": "INCOMING when the customer (in a group, a member) sent the voice note, OUTGOING when your team or a bot did.\n\n`INCOMING` `OUTGOING`",
      "examples": [
        "INCOMING"
      ]
    },
    "durationSeconds": {
      "type": [
        "integer",
        "null"
      ],
      "description": "Length of the voice note in seconds, when known.",
      "examples": [
        4
      ]
    },
    "language": {
      "type": [
        "string",
        "null"
      ],
      "description": "Language spoken in the voice note, as a short tag such as `hi`, `en` or `hi-en` (mixed); `und` when it could not be told.",
      "examples": [
        "hi-en"
      ]
    },
    "transcript": {
      "type": "string",
      "description": "The transcript in English.",
      "examples": [
        "My order is broken. I want a refund."
      ]
    },
    "generatedAt": {
      "type": "string",
      "format": "date-time",
      "description": "When the transcript was generated.",
      "examples": [
        "2026-11-04T16:17:25.000Z"
      ]
    }
  },
  "title": "VoiceNoteTranscriptResponseDto",
  "x-readme-ref-name": "VoiceNoteTranscriptResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default VoiceNoteTranscriptResponseDto
