const CheckRevertedOnTimeDto = {
  "type": "object",
  "properties": {
    "phoneNumber": {
      "description": "Phone number of customer",
      "type": "string",
      "minLength": 7,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "+919999999999"
      ]
    },
    "waitingForResponseInSec": {
      "description": "Wait time for response in seconds.",
      "type": "number",
      "examples": [
        60
      ]
    },
    "defaultAgentName": {
      "description": "Default name for the agent",
      "type": "string",
      "examples": [
        "abc"
      ]
    },
    "defaultAgentNumber": {
      "description": "Default number of the agent",
      "type": "string",
      "minLength": 7,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "+919999999999"
      ]
    },
    "wabaNumber": {
      "description": "Waba Number",
      "type": "string",
      "minLength": 7,
      "maxLength": 15,
      "format": "phone",
      "examples": [
        "+919999999999"
      ]
    }
  },
  "title": "CheckRevertedOnTimeDto",
  "x-readme-ref-name": "CheckRevertedOnTimeDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default CheckRevertedOnTimeDto
