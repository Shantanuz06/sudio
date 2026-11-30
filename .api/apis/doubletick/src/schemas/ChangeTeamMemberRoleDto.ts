import RoleReferenceDto from './RoleReferenceDto.js';
import WabaRoleChangeDto from './WabaRoleChangeDto.js';

const ChangeTeamMemberRoleDto = {
  "type": "object",
  "properties": {
    "memberPhoneNumber": {
      "type": "string",
      "description": "Phone number (with country code) of the team member whose roles are being changed.",
      "examples": [
        "919999999999"
      ]
    },
    "orgRole": RoleReferenceDto,
    "wabaRoles": {
      "type": "array",
      "description": "Per-WABA role changes for the member. Each entry references its role by EITHER roleId OR roleName (both are returned by Get All Roles) — the example below shows one of each. Optional, but at least one of orgRole or wabaRoles must be provided. Duplicate wabaNumber entries are rejected.",
      "items": WabaRoleChangeDto
    }
  },
  "required": [
    "memberPhoneNumber"
  ],
  "title": "ChangeTeamMemberRoleDto",
  "x-readme-ref-name": "ChangeTeamMemberRoleDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default ChangeTeamMemberRoleDto
