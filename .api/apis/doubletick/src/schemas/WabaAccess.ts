const WabaAccess = {
  "type": "object",
  "properties": {
    "wabaNumber": {
      "type": "string",
      "minLength": 1
    },
    "wabaRoleId": {
      "type": "string",
      "format": "uuid"
    }
  },
  "title": "WabaAccess",
  "x-readme-ref-name": "WabaAccess"
} as const;
export default WabaAccess
