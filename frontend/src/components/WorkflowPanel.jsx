const workflowSteps = [
  {
    number: "01",
    title: "Collect a report",
    description:
      "Record a medicine-use observation after obtaining consent.",
  },
  {
    number: "02",
    title: "Analyse possible risks",
    description:
      "The system will classify possible misuse categories for review.",
  },
  {
    number: "03",
    title: "Support awareness planning",
    description:
      "Aggregate patterns can guide community-level awareness campaigns.",
  },
];

function WorkflowPanel() {
  return (
    <div className="panel">
      <p className="eyebrow">REPORTING WORKFLOW</p>
      <h3>Start with a community report</h3>

      <div className="workflow-list">
        {workflowSteps.map((step) => (
          <div className="workflow-item" key={step.number}>
            <div className="step-number">{step.number}</div>

            <div>
              <h4>{step.title}</h4>
              <p>{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WorkflowPanel;
