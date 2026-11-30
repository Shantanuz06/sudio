const ChangeReportingManagerDto = {
  "type": "object",
  "properties": {
    "reportingManagerPhoneNumber": {
      "type": "string",
      "description": "Phone number of the reporting manager"
    },
    "memberPhoneNumber": {
      "type": "string",
      "description": "Phone number of the member"
    }
  },
  "required": [
    "reportingManagerPhoneNumber",
    "memberPhoneNumber"
  ],
  "title": "ChangeReportingManagerDto",
  "x-readme-ref-name": "ChangeReportingManagerDto",
  "$schema": "http://json-schema.org/draft-04/schema#"
} as const;
export default ChangeReportingManagerDto
