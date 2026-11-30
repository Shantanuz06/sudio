const ChannelProfileDto = {
  "type": "object",
  "properties": {
    "websites": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "examples": [
        "https://acme.com"
      ]
    },
    "email": {
      "type": "string",
      "examples": [
        "support@acme.com"
      ]
    },
    "vertical": {
      "type": "string",
      "examples": [
        "Medical and Health"
      ]
    },
    "address": {
      "type": "string",
      "examples": [
        "1 Market St, San Francisco"
      ]
    },
    "description": {
      "type": "string",
      "examples": [
        "24x7 customer support"
      ]
    },
    "logo": {
      "type": "string",
      "description": "URL of the stored logo.",
      "examples": [
        "https://media.doubletick.io/acme/logo.png"
      ]
    },
    "about": {
      "type": "string",
      "examples": [
        "Welcome to Acme"
      ]
    },
    "orgName": {
      "type": "string",
      "examples": [
        "Acme Inc"
      ]
    },
    "displayName": {
      "type": "string",
      "examples": [
        "Acme Support"
      ]
    },
    "useMetaName": {
      "type": "boolean",
      "examples": [
        false
      ]
    }
  },
  "title": "ChannelProfileDto",
  "x-readme-ref-name": "ChannelProfileDto"
} as const;
export default ChannelProfileDto
