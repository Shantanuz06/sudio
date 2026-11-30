import WabaAccess from './WabaAccess.js';

const Member = {
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "minLength": 1
    },
    "phone": {
      "type": "string",
      "minLength": 1
    },
    "email": {
      "type": "string",
      "format": "email"
    },
    "orgRoleId": {
      "type": "string",
      "format": "uuid"
    },
    "wabaAccess": {
      "type": "array",
      "items": WabaAccess
    },
    "addToTeamDirectly": {
      "type": "boolean"
    },
    "sendInviteMessage": {
      "type": "boolean"
    }
  },
  "title": "Member",
  "x-readme-ref-name": "Member"
} as const;
export default Member
