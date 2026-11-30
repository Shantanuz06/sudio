const ExportChatsDto = {
  "type": "object",
  "properties": {
    "customerPhoneNumber": {
      "type": "string",
      "description": "The phone number of customer",
      "minLength": 10,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "919999999999"
      ]
    },
    "wabaNumber": {
      "type": "string",
      "description": "The wabaNumber of integration for which you want to export chats",
      "minLength": 10,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "919999999999"
      ]
    },
    "startDate": {
      "type": "string",
      "description": "The starting date from which chat messages will be exported. This date should be formatted as 'DD-MM-YYYY'.",
      "examples": [
        "14-05-2024"
      ]
    },
    "endDate": {
      "type": "string",
      "description": "The ending date up to which chat messages will be exported. This date should also be formatted as 'DD-MM-YYYY'.",
      "examples": [
        "20-05-2024"
      ]
    },
    "includeMedia": {
      "type": "boolean",
      "description": "If true then it will include shared media link",
      "examples": [
        true
      ]
    }
  },
  "required": [
    "customerPhoneNumber",
    "wabaNumber",
    "startDate",
    "endDate",
    "includeMedia"
  ],
  "title": "ExportChatsDto",
  "x-readme-ref-name": "ExportChatsDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default ExportChatsDto
