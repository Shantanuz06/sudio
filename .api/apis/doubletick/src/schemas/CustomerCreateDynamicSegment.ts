const CustomerCreateDynamicSegment = {
  "body": {
    "type": "object",
    "required": [
      "name",
      "filters"
    ],
    "properties": {
      "name": {
        "type": "string",
        "maxLength": 255,
        "examples": [
          "Mumbai leads"
        ]
      },
      "description": {
        "type": "string",
        "maxLength": 1000,
        "examples": [
          "Named leads in Mumbai or Thane"
        ]
      },
      "filters": {
        "type": "object",
        "required": [
          "filterGroups"
        ],
        "properties": {
          "filterGroups": {
            "type": "array",
            "minItems": 1,
            "maxItems": 25,
            "items": {
              "type": "object",
              "required": [
                "conditions"
              ],
              "properties": {
                "joinWithPrevious": {
                  "type": "string",
                  "enum": [
                    "AND",
                    "OR"
                  ],
                  "description": "How this group joins the previous one. Default AND. Not allowed on the first group"
                },
                "conditions": {
                  "type": "array",
                  "minItems": 1,
                  "items": {
                    "type": "object",
                    "required": [
                      "id",
                      "type",
                      "operator"
                    ],
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Field name as shown in the dashboard",
                        "examples": [
                          "Name"
                        ]
                      },
                      "type": {
                        "type": "string",
                        "enum": [
                          "text",
                          "number",
                          "date",
                          "boolean",
                          "array",
                          "single_select",
                          "multi_select"
                        ],
                        "examples": [
                          "text"
                        ]
                      },
                      "operator": {
                        "type": "string",
                        "examples": [
                          "CONTAINS"
                        ]
                      },
                      "value": {
                        "type": "object",
                        "required": [
                          "type"
                        ],
                        "properties": {
                          "type": {
                            "type": "string",
                            "enum": [
                              "VALUE",
                              "BETWEEN",
                              "DATE_PERIOD",
                              "NO_VALUE"
                            ],
                            "examples": [
                              "VALUE"
                            ]
                          },
                          "value": {
                            "description": "Used with VALUE (text, number, boolean, date, or list of texts) and DATE_PERIOD (number greater than 0)"
                          },
                          "start": {
                            "description": "Used with BETWEEN"
                          },
                          "end": {
                            "description": "Used with BETWEEN"
                          },
                          "suffix": {
                            "type": "string",
                            "enum": [
                              "seconds",
                              "minutes",
                              "hours",
                              "days",
                              "weeks",
                              "months",
                              "years"
                            ],
                            "description": "Used with DATE_PERIOD"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "userPreference": {
        "type": "object",
        "required": [
          "fieldIds"
        ],
        "properties": {
          "fieldIds": {
            "type": "array",
            "minItems": 1,
            "items": {
              "type": "object",
              "required": [
                "id",
                "type"
              ],
              "properties": {
                "id": {
                  "type": "string",
                  "examples": [
                    "Name"
                  ]
                },
                "type": {
                  "type": "string",
                  "examples": [
                    "text"
                  ]
                }
              }
            },
            "description": "Columns shown for the segment, no duplicates"
          },
          "sort": {
            "type": "array",
            "items": {
              "type": "object",
              "required": [
                "fieldId",
                "type",
                "direction"
              ],
              "properties": {
                "fieldId": {
                  "type": "string",
                  "examples": [
                    "Name"
                  ]
                },
                "type": {
                  "type": "string",
                  "examples": [
                    "text"
                  ]
                },
                "direction": {
                  "type": "string",
                  "enum": [
                    "asc",
                    "desc"
                  ]
                }
              }
            },
            "description": "Sort order, no duplicates"
          }
        }
      }
    },
    "$schema": "http://json-schema.org/draft-04/schema#"
  },
  "response": {
    "200": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "examples": [
            "group_Lhma9rchYB"
          ]
        },
        "name": {
          "type": "string"
        },
        "description": {
          "type": "string"
        },
        "type": {
          "type": "string",
          "examples": [
            "DYNAMIC_SEGMENT"
          ]
        },
        "filters": {
          "type": "object",
          "properties": {
            "filterGroups": {
              "type": "array",
              "items": {
                "type": "object",
                "required": [
                  "conditions"
                ],
                "properties": {
                  "joinWithPrevious": {
                    "type": "string",
                    "enum": [
                      "AND",
                      "OR"
                    ],
                    "description": "How this group joins the previous one. Default AND. Not allowed on the first group\n\n`AND` `OR`"
                  },
                  "conditions": {
                    "type": "array",
                    "minItems": 1,
                    "items": {
                      "type": "object",
                      "required": [
                        "id",
                        "type",
                        "operator"
                      ],
                      "properties": {
                        "id": {
                          "type": "string",
                          "description": "Field name as shown in the dashboard",
                          "examples": [
                            "Name"
                          ]
                        },
                        "type": {
                          "type": "string",
                          "enum": [
                            "text",
                            "number",
                            "date",
                            "boolean",
                            "array",
                            "single_select",
                            "multi_select"
                          ],
                          "examples": [
                            "text"
                          ],
                          "description": "`text` `number` `date` `boolean` `array` `single_select` `multi_select`"
                        },
                        "operator": {
                          "type": "string",
                          "examples": [
                            "CONTAINS"
                          ]
                        },
                        "value": {
                          "type": "object",
                          "required": [
                            "type"
                          ],
                          "properties": {
                            "type": {
                              "type": "string",
                              "enum": [
                                "VALUE",
                                "BETWEEN",
                                "DATE_PERIOD",
                                "NO_VALUE"
                              ],
                              "examples": [
                                "VALUE"
                              ],
                              "description": "`VALUE` `BETWEEN` `DATE_PERIOD` `NO_VALUE`"
                            },
                            "value": {
                              "description": "Used with VALUE (text, number, boolean, date, or list of texts) and DATE_PERIOD (number greater than 0)"
                            },
                            "start": {
                              "description": "Used with BETWEEN"
                            },
                            "end": {
                              "description": "Used with BETWEEN"
                            },
                            "suffix": {
                              "type": "string",
                              "enum": [
                                "seconds",
                                "minutes",
                                "hours",
                                "days",
                                "weeks",
                                "months",
                                "years"
                              ],
                              "description": "Used with DATE_PERIOD\n\n`seconds` `minutes` `hours` `days` `weeks` `months` `years`"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "userPreference": {
          "type": "object",
          "required": [
            "fieldIds"
          ],
          "properties": {
            "fieldIds": {
              "type": "array",
              "minItems": 1,
              "items": {
                "type": "object",
                "required": [
                  "id",
                  "type"
                ],
                "properties": {
                  "id": {
                    "type": "string",
                    "examples": [
                      "Name"
                    ]
                  },
                  "type": {
                    "type": "string",
                    "examples": [
                      "text"
                    ]
                  }
                }
              },
              "description": "Columns shown for the segment, no duplicates"
            },
            "sort": {
              "type": "array",
              "items": {
                "type": "object",
                "required": [
                  "fieldId",
                  "type",
                  "direction"
                ],
                "properties": {
                  "fieldId": {
                    "type": "string",
                    "examples": [
                      "Name"
                    ]
                  },
                  "type": {
                    "type": "string",
                    "examples": [
                      "text"
                    ]
                  },
                  "direction": {
                    "type": "string",
                    "enum": [
                      "asc",
                      "desc"
                    ],
                    "description": "`asc` `desc`"
                  }
                }
              },
              "description": "Sort order, no duplicates"
            }
          }
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "400": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            400
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Bad Request"
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "filters.filterGroups[0].conditions[0].value.type must be VALUE for the operator CONTAINS"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    },
    "429": {
      "type": "object",
      "properties": {
        "statusCode": {
          "type": "number",
          "examples": [
            429
          ]
        },
        "error": {
          "type": "string",
          "examples": [
            "Too Many Requests"
          ]
        },
        "message": {
          "type": "string",
          "examples": [
            "Too Many Requests: Rate Limit Exceeded"
          ]
        }
      },
      "$schema": "http://json-schema.org/draft-04/schema#"
    }
  }
} as const;
export default CustomerCreateDynamicSegment
