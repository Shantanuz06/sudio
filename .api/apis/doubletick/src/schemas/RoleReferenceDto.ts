const RoleReferenceDto = {
  "description": "New organization-level role for the member, referenced by EITHER roleId OR roleName (both are returned by Get All Roles). Optional, but at least one of orgRole or wabaRoles must be provided.",
  "type": "object",
  "title": "RoleReferenceDto",
  "x-readme-ref-name": "RoleReferenceDto",
  "properties": {
    "roleId": {
      "type": "string",
      "description": "Role id as returned by Get All Roles. Provide exactly one of roleId or roleName.",
      "examples": [
        "9f8b7c6d-1234-4a5b-8c9d-0e1f2a3b4c5d"
      ]
    },
    "roleName": {
      "type": "string",
      "description": "Role name as returned by Get All Roles. Provide exactly one of roleId or roleName. Matched exactly (case-sensitive).",
      "examples": [
        "Admin"
      ]
    }
  }
} as const;
export default RoleReferenceDto
