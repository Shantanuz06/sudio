const UpdateChannelDetailsDto = {
  "type": "object",
  "required": [
    "integrationId"
  ],
  "properties": {
    "integrationId": {
      "type": "string",
      "description": "ID of the channel (WABA integration) to update. Must belong to your organization.",
      "examples": [
        "intg_0000000001"
      ]
    },
    "displayName": {
      "type": "string",
      "maxLength": 256,
      "examples": [
        "Acme Support"
      ]
    },
    "address": {
      "type": "string",
      "maxLength": 256,
      "examples": [
        "1 Market St, San Francisco"
      ]
    },
    "description": {
      "type": "string",
      "maxLength": 512,
      "examples": [
        "24x7 customer support"
      ]
    },
    "email": {
      "type": "string",
      "format": "email",
      "maxLength": 128,
      "examples": [
        "support@acme.com"
      ]
    },
    "vertical": {
      "type": "string",
      "enum": [
        "Automotive",
        "Beauty, Spa and Salon",
        "Clothing and Apparel",
        "Education",
        "Entertainment",
        "Event Planning and Service",
        "Finance and Banking",
        "Food and Grocery",
        "Public Service",
        "Hotel and Lodging",
        "Medical and Health",
        "Non-profit",
        "Professional Services",
        "Shopping and Retail",
        "Travel and Transportation",
        "Restaurant",
        "Other"
      ],
      "examples": [
        "Medical and Health"
      ]
    },
    "about": {
      "type": "string",
      "minLength": 1,
      "maxLength": 139,
      "description": "Profile 'about' text. Must not contain ~, ```, *, or _.",
      "examples": [
        "Welcome to Acme"
      ]
    },
    "websites": {
      "type": "array",
      "maxItems": 2,
      "items": {
        "type": "string",
        "format": "uri",
        "maxLength": 256
      },
      "examples": [
        "https://acme.com"
      ]
    },
    "logoUrl": {
      "type": "string",
      "format": "uri",
      "maxLength": 2048,
      "description": "Public https URL of a JPG or PNG logo (square, max 640x640px, max 800KB). Alternative to the binary `logo`; both cannot be sent together.",
      "examples": [
        "https://acme.com/logo.png"
      ]
    }
  },
  "title": "UpdateChannelDetailsDto",
  "x-readme-ref-name": "UpdateChannelDetailsDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default UpdateChannelDetailsDto
