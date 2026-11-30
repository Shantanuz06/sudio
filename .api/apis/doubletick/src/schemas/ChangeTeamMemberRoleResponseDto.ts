import ChangeTeamMemberRoleWabaRolesResultDto from './ChangeTeamMemberRoleWabaRolesResultDto.js';

const ChangeTeamMemberRoleResponseDto = {
  "type": "object",
  "properties": {
    "success": {
      "type": "boolean",
      "examples": [
        true
      ]
    },
    "memberPhoneNumber": {
      "type": "string",
      "description": "Phone number of the team member whose role was changed",
      "examples": [
        "919999999999"
      ]
    },
    "orgRoleId": {
      "type": "string",
      "description": "Resulting org role id. Present only if orgRole was requested.",
      "examples": [
        "9f8b7c6d-1234-4a5b-8c9d-0e1f2a3b4c5d"
      ]
    },
    "orgRoleName": {
      "type": "string",
      "description": "Resulting org role name. Present only if orgRole was requested.",
      "examples": [
        "ADMIN"
      ]
    },
    "wabaRoles": ChangeTeamMemberRoleWabaRolesResultDto
  },
  "required": [
    "success",
    "memberPhoneNumber"
  ],
  "title": "ChangeTeamMemberRoleResponseDto",
  "x-readme-ref-name": "ChangeTeamMemberRoleResponseDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default ChangeTeamMemberRoleResponseDto
