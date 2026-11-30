const MakeTeamMemberReportingManagerDto = {
  "type": "object",
  "properties": {
    "reportingManagerPhoneNumber": {
      "type": "string",
      "description": "Phone number of the team member to promote to reporting manager",
      "examples": [
        "919999999999"
      ]
    },
    "teamMemberPhoneNumbers": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Phone numbers of existing members to assign under the new reporting manager. Required if the member does not already have a team.",
      "examples": [
        "919999999999",
        "918888888888"
      ]
    }
  },
  "required": [
    "reportingManagerPhoneNumber"
  ],
  "title": "MakeTeamMemberReportingManagerDto",
  "x-readme-ref-name": "MakeTeamMemberReportingManagerDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default MakeTeamMemberReportingManagerDto
