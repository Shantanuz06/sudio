const ReportingManagerDetails = {
  "type": "object",
  "properties": {
    "id": {
      "type": "string",
      "description": "Unique identifier of the reporting manager"
    },
    "name": {
      "type": "string",
      "description": "Name of the reporting manager"
    },
    "phone": {
      "type": "string",
      "description": "Phone number of the reporting manager"
    },
    "email": {
      "type": "string",
      "description": "Email of the reporting manager (optional)"
    },
    "joinDate": {
      "type": "string",
      "format": "date-time",
      "description": "Date when the reporting manager joined"
    }
  },
  "title": "ReportingManagerDetails",
  "x-readme-ref-name": "ReportingManagerDetails"
} as const;
export default ReportingManagerDetails
