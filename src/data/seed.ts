import { StoreState } from "../domain/models";

export const seedData: StoreState = {
  queues: [
    {
      id: "queue-funding-review",
      name: "Funding Review",
      priority: "high",
      taskIds: ["task-funding-bank-statements", "task-funding-dealer-review"],
      workflowId: "workflow-funding-review",
      metrics: {
        completedCount: 182,
        avgCompletionHours: 4.6
      }
    },
    {
      id: "queue-income-verification",
      name: "Income Verification",
      priority: "medium",
      taskIds: ["task-income-paystub", "task-income-employer-call"],
      workflowId: "workflow-income-verification",
      metrics: {
        completedCount: 96,
        avgCompletionHours: 7.2
      }
    },
    {
      id: "queue-fraud-checks",
      name: "Fraud Checks",
      priority: "high",
      taskIds: ["task-fraud-identity", "task-fraud-device"],
      workflowId: "workflow-fraud-checks",
      metrics: {
        completedCount: 43,
        avgCompletionHours: 2.8
      }
    }
  ],
  tasks: [
    {
      id: "task-funding-bank-statements",
      queueId: "queue-funding-review",
      title: "Review bank statements",
      assigneeRole: "funding-specialist",
      requiredDocs: ["bank_statement", "signed_contract"]
    },
    {
      id: "task-funding-dealer-review",
      queueId: "queue-funding-review",
      title: "Confirm dealer funding package",
      assigneeRole: "dealer-ops",
      requiredDocs: ["dealer_invoice", "title_application"]
    },
    {
      id: "task-income-paystub",
      queueId: "queue-income-verification",
      title: "Validate submitted paystub",
      assigneeRole: "income-analyst",
      requiredDocs: ["paystub"]
    },
    {
      id: "task-income-employer-call",
      queueId: "queue-income-verification",
      title: "Complete employer verification call",
      assigneeRole: "income-analyst",
      requiredDocs: ["employment_authorization"]
    },
    {
      id: "task-fraud-identity",
      queueId: "queue-fraud-checks",
      title: "Run identity review",
      assigneeRole: "fraud-analyst",
      requiredDocs: ["drivers_license", "proof_of_address"]
    },
    {
      id: "task-fraud-device",
      queueId: "queue-fraud-checks",
      title: "Review device signals",
      assigneeRole: "fraud-analyst",
      requiredDocs: ["device_report"]
    }
  ],
  workflows: [
    {
      id: "workflow-funding-review",
      queueId: "queue-funding-review",
      steps: [
        {
          id: "step-funding-intake",
          name: "Funding intake",
          rule: "All required funding documents must be present."
        },
        {
          id: "step-funding-approval",
          name: "Funding approval",
          rule: "Senior review required for contracts above threshold."
        }
      ]
    },
    {
      id: "workflow-income-verification",
      queueId: "queue-income-verification",
      steps: [
        {
          id: "step-income-doc-review",
          name: "Document review",
          rule: "Income documents must match applicant profile."
        },
        {
          id: "step-income-final-check",
          name: "Final check",
          rule: "Escalate if employment cannot be confirmed."
        }
      ]
    },
    {
      id: "workflow-fraud-checks",
      queueId: "queue-fraud-checks",
      steps: [
        {
          id: "step-fraud-risk-score",
          name: "Risk score review",
          rule: "Risk score above threshold requires manual review."
        },
        {
          id: "step-fraud-resolution",
          name: "Resolution",
          rule: "Queue can close only after identity and device review pass."
        }
      ]
    }
  ]
};
