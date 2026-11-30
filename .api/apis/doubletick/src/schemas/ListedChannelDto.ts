import ListedChannelProfileDto from './ListedChannelProfileDto.js';

const ListedChannelDto = {
  "type": "object",
  "properties": {
    "channelId": {
      "type": "string",
      "examples": [
        "intg_0000000001"
      ]
    },
    "wabaNumber": {
      "type": [
        "string",
        "null"
      ],
      "description": "WhatsApp number of the channel.",
      "examples": [
        "919999999999"
      ]
    },
    "displayName": {
      "type": [
        "string",
        "null"
      ],
      "description": "Display name of the channel.",
      "examples": [
        "Acme Support"
      ]
    },
    "status": {
      "type": "string",
      "enum": [
        "CONNECTED"
      ],
      "examples": [
        "CONNECTED"
      ],
      "description": "`CONNECTED`"
    },
    "useMetaName": {
      "type": "boolean",
      "examples": [
        false
      ]
    },
    "profile": ListedChannelProfileDto
  },
  "title": "ListedChannelDto",
  "x-readme-ref-name": "ListedChannelDto"
} as const;
export default ListedChannelDto
