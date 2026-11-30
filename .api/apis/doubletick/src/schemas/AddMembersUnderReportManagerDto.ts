import Member from './Member.js';

const AddMembersUnderReportManagerDto = {
  "type": "object",
  "properties": {
    "reportingManagerPhoneNumber": {
      "type": "string",
      "minLength": 1
    },
    "members": {
      "type": "array",
      "items": Member
    }
  },
  "title": "AddMembersUnderReportManagerDto",
  "x-readme-ref-name": "AddMembersUnderReportManagerDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default AddMembersUnderReportManagerDto
