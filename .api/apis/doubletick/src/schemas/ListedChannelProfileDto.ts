const ListedChannelProfileDto = {
  "description": "`null` when this channel has no business profile.",
  "type": [
    "object",
    "null"
  ],
  "title": "ListedChannelProfileDto",
  "x-readme-ref-name": "ListedChannelProfileDto",
  "properties": {
    "websites": {
      "type": "array",
      "description": "Empty array when the channel has no websites set.",
      "examples": [
        "https://acme.com"
      ],
      "items": {
        "type": "string",
        "examples": [
          "https://acme.com"
        ]
      }
    },
    "email": {
      "type": [
        "string",
        "null"
      ],
      "examples": [
        "support@acme.com"
      ]
    },
    "vertical": {
      "type": [
        "string",
        "null"
      ],
      "examples": [
        "Medical and Health"
      ]
    },
    "address": {
      "type": [
        "string",
        "null"
      ],
      "examples": [
        "1 Market St, San Francisco"
      ]
    },
    "description": {
      "type": [
        "string",
        "null"
      ],
      "examples": [
        "24x7 customer support"
      ]
    },
    "about": {
      "type": [
        "string",
        "null"
      ],
      "examples": [
        "Welcome to Acme"
      ]
    },
    "logo": {
      "type": [
        "string",
        "null"
      ],
      "description": "URL of the stored logo. `null` when the channel has no logo.",
      "examples": [
        "https://media.doubletick.io/acme/logo.png"
      ]
    }
  }
} as const;
export default ListedChannelProfileDto
