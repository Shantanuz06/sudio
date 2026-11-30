import ChangeTeamMemberRoleWabaRoleErrorDto from './ChangeTeamMemberRoleWabaRoleErrorDto.js';
import ChangeTeamMemberRoleWabaRoleResponseDto from './ChangeTeamMemberRoleWabaRoleResponseDto.js';

const ChangeTeamMemberRoleWabaRolesResultDto = {
  "description": "Per-entry outcome for the requested WABA role changes (partial success: valid entries are applied, invalid entries are reported in errored). Present only if wabaRoles was requested.",
  "type": "object",
  "required": [
    "added",
    "errored"
  ],
  "title": "ChangeTeamMemberRoleWabaRolesResultDto",
  "x-readme-ref-name": "ChangeTeamMemberRoleWabaRolesResultDto",
  "properties": {
    "added": {
      "type": "array",
      "description": "Entries that were applied successfully",
      "items": ChangeTeamMemberRoleWabaRoleResponseDto
    },
    "errored": {
      "type": "array",
      "description": "Entries that failed validation. Valid entries are still applied.",
      "items": ChangeTeamMemberRoleWabaRoleErrorDto
    }
  }
} as const;
export default ChangeTeamMemberRoleWabaRolesResultDto
