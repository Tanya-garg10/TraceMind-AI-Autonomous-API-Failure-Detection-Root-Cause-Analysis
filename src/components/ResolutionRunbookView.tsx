import React, { useState } from 'react';
import {
  FileText,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ShieldAlert,
  Zap,
  Code,
  Terminal,
  Users,
  Layers,
  ArrowRight
} from 'lucide-react';
import { ResolutionRunbook } from '../types';

interface ResolutionRunbookViewProps {
  runbook: ResolutionRunbook;
  onShowToast: (type: 'success' | 'warning' | 'error' | 'info', title: string, msg: string) => void;
}

export const ResolutionRunbookView: React.FC<ResolutionRunbookViewProps> = ({
  runbook,
  onShowToast
}) => {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    onShowToast('success', 'Copied', 'Text copied to clipboard');
  };

  const toggleStep = (stepNumber: number) => {
    setExpandedStep(expandedStep === stepNumber ? null : stepNumber);
  };

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const exportRunbook = () => {
    const markdown = generateRunbookMarkdown();
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resolution-runbook-${runbook.incidentId}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onShowToast('success', 'Runbook Exported', 'Resolution runbook downloaded as Markdown');
  };

  const generateRunbookMarkdown = () => {
    return `# Resolution Runbook: ${runbook.title}

**Incident ID:** ${runbook.incidentId}
**Runbook ID:** ${runbook.runbookId}
**Severity:** ${runbook.severity}
**Root Cause:** ${runbook.rootCause}
**Estimated Resolution Time:** ${runbook.estimatedResolutionTime}
**Generated At:** ${runbook.generatedAt}

---

## Prerequisites

${runbook.prerequisites.map(p => `- ${p}`).join('\n')}

---

## Resolution Steps

${runbook.steps.map(step => `
### Step ${step.stepNumber}: ${step.title}

**Description:** ${step.description}
**Action Type:** ${step.actionType}
**Estimated Time:** ${step.estimatedTime}
**Complexity:** ${step.complexity}
**Owner:** ${step.owner}

**Verification:** ${step.verification}

${step.commands ? `**Commands:**
\`\`\`bash
${step.commands.join('\n')}
\`\`\`` : ''}

${step.codeChanges ? step.codeChanges.map(change => `
**Code Change: ${change.filename}**
\`\`\`${change.filename.includes('.ts') ? 'typescript' : 'yaml'}
${change.codeBefore}
\`\`\`

to:

\`\`\`${change.filename.includes('.ts') ? 'typescript' : 'yaml'}
${change.codeAfter}
\`\`\`
`).join('\n') : ''}
`).join('\n')}

---

## Verification Criteria

${runbook.verificationCriteria.map(vc => `
- **${vc.metric}**: ${vc.threshold} - ${vc.description} (${vc.verificationMethod})
`).join('\n')}

---

## Rollback Plan

**Trigger Conditions:**
${runbook.rollbackPlan.triggerConditions.map(c => `- ${c}`).join('\n')}

**Rollback Steps:**
${runbook.rollbackPlan.steps.map(s => `${s}`).join('\n')}

**Estimated Rollback Time:** ${runbook.rollbackPlan.estimatedRollbackTime}

**Success Criteria:**
${runbook.rollbackPlan.successCriteria.map(c => `- ${c}`).join('\n')}

---

## Risk Assessment

**Overall Risk:** ${runbook.riskAssessment.overallRisk}

**Impact Areas:**
${runbook.riskAssessment.impactAreas.map(area => `- ${area}`).join('\n')}

**Potential Side Effects:**
${runbook.riskAssessment.potentialSideEffects.map(effect => `- ${effect}`).join('\n')}

**Mitigation Strategies:**
${runbook.riskAssessment.mitigationStrategies.map(strategy => `- ${strategy}`).join('\n')}
`;
  };

  const getActionTypeColor = (actionType: string) => {
    switch (actionType) {
      case 'immediate': return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      case 'intermediate': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'long_term': return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
      default: return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'low': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'medium': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'high': return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      default: return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-[#0e1626] to-[#0b101c] border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-white tracking-tight">
                Resolution Runbook
              </h1>
              <p className="text-xs text-slate-400">
                Automated incident resolution procedures with verification and rollback plans
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportRunbook}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-lg shadow-cyan-950/50 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Runbook</span>
          </button>
        </div>
      </div>

      {/* Runbook Metadata */}
      <div className="p-6 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Estimated Time</span>
            </div>
            <div className="text-lg font-bold text-white">{runbook.estimatedResolutionTime}</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Severity</span>
            </div>
            <div className="text-lg font-bold text-white">{runbook.severity}</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center gap-2 mb-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Overall Risk</span>
            </div>
            <div className="text-lg font-bold text-white">{runbook.riskAssessment.overallRisk}</div>
          </div>
        </div>
      </div>

      {/* Prerequisites */}
      <div className="p-6 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white tracking-tight uppercase">
            Prerequisites
          </h3>
        </div>
        <div className="space-y-2">
          {runbook.prerequisites.map((prereq, index) => (
            <div
              key={index}
              className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-200"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{prereq}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Resolution Steps */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold text-white tracking-tight uppercase">
            Resolution Steps
          </h3>
        </div>
        
        {runbook.steps.map((step) => (
          <div
            key={step.stepNumber}
            className={`p-5 rounded-2xl border transition-all ${
              expandedStep === step.stepNumber
                ? 'bg-slate-900/80 border-cyan-500/40 shadow-lg'
                : 'bg-[#0B0F19] border-slate-800'
            }`}
          >
            <button
              onClick={() => toggleStep(step.stepNumber)}
              className="flex items-center justify-between w-full text-left"
            >
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-lg bg-cyan-950 text-cyan-300 border border-cyan-800 flex items-center justify-center font-bold text-sm shrink-0">
                  {step.stepNumber}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-bold text-white">{step.title}</h4>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getActionTypeColor(step.actionType)}`}>
                      {step.actionType}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getComplexityColor(step.complexity)}`}>
                      {step.complexity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{step.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-[10px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {step.estimatedTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {step.owner}
                    </span>
                  </div>
                </div>
              </div>
              {expandedStep === step.stepNumber ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </button>

            {expandedStep === step.stepNumber && (
              <div className="mt-4 pt-4 border-t border-slate-800 space-y-4">
                {/* Verification */}
                <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-900/40">
                  <div className="text-[10px] text-emerald-400 font-semibold uppercase mb-1">Verification</div>
                  <div className="text-xs text-slate-200">{step.verification}</div>
                </div>

                {/* Commands */}
                {step.commands && step.commands.length > 0 && (
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase mb-2">Commands</div>
                    <div className="space-y-2">
                      {step.commands.map((command, index) => (
                        <div
                          key={index}
                          className="flex items-start justify-between p-3 rounded-lg bg-slate-950 border border-slate-800"
                        >
                          <code className="text-xs font-mono text-cyan-300 flex-1">{command}</code>
                          <button
                            onClick={() => copyToClipboard(command)}
                            className="ml-2 p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Code Changes */}
                {step.codeChanges && step.codeChanges.length > 0 && (
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase mb-2">Code Changes</div>
                    {step.codeChanges.map((change, index) => (
                      <div key={index} className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Code className="w-4 h-4 text-purple-400" />
                          <span className="text-xs font-mono text-white">{change.filename}</span>
                        </div>
                        <div className="text-xs text-slate-400">{change.description}</div>
                        <div className="space-y-2">
                          <div>
                            <div className="text-[10px] text-rose-400 font-semibold uppercase mb-1">Before</div>
                            <pre className="p-3 rounded-lg bg-rose-950/20 border border-rose-900/40 text-[11px] font-mono text-rose-200 overflow-x-auto">
                              {change.codeBefore}
                            </pre>
                          </div>
                          <div className="flex justify-center">
                            <ArrowRight className="w-4 h-4 text-slate-500" />
                          </div>
                          <div>
                            <div className="text-[10px] text-emerald-400 font-semibold uppercase mb-1">After</div>
                            <pre className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-900/40 text-[11px] font-mono text-emerald-200 overflow-x-auto">
                              {change.codeAfter}
                            </pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Dependencies */}
                {step.dependencies && step.dependencies.length > 0 && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Layers className="w-3 h-3" />
                    <span>Depends on steps: {step.dependencies.join(', ')}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Verification Criteria */}
      <div className="p-6 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white tracking-tight uppercase">
            Verification Criteria
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {runbook.verificationCriteria.map((vc) => (
            <div
              key={vc.id}
              className="p-4 rounded-xl bg-slate-900/60 border border-slate-800"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white">{vc.metric}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  vc.verificationMethod === 'automated'
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                }`}>
                  {vc.verificationMethod}
                </span>
              </div>
              <div className="text-lg font-bold text-cyan-300 mb-1">{vc.threshold}</div>
              <div className="text-xs text-slate-400">{vc.description}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Rollback Plan */}
      <div className="p-6 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-xl">
        <button
          onClick={() => toggleSection('rollback')}
          className="flex items-center justify-between w-full text-left"
        >
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <h3 className="text-sm font-bold text-white tracking-tight uppercase">
              Rollback Plan
            </h3>
          </div>
          {expandedSection === 'rollback' ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>
        {expandedSection === 'rollback' && (
          <div className="mt-4 space-y-4">
            <div>
              <div className="text-[10px] text-rose-400 font-semibold uppercase mb-2">Trigger Conditions</div>
              <div className="space-y-2">
                {runbook.rollbackPlan.triggerConditions.map((condition, index) => (
                  <div
                    key={index}
                    className="p-3 rounded-lg bg-rose-950/20 border border-rose-900/40 text-xs text-rose-200"
                  >
                    {condition}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase mb-2">Rollback Steps</div>
              <div className="space-y-2">
                {runbook.rollbackPlan.steps.map((step, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-200"
                  >
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center font-bold text-[10px] shrink-0">
                      {index + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase mb-1">Estimated Rollback Time</div>
                <div className="text-sm font-bold text-white">{runbook.rollbackPlan.estimatedRollbackTime}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase mb-1">Success Criteria</div>
                <div className="text-xs text-slate-300">{runbook.rollbackPlan.successCriteria.length} criteria defined</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Risk Assessment */}
      <div className="p-6 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold text-white tracking-tight uppercase">
            Risk Assessment
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-[10px] text-slate-400 uppercase">Impact Areas</div>
            {runbook.riskAssessment.impactAreas.map((area, index) => (
              <div key={index} className="text-xs text-slate-200">• {area}</div>
            ))}
          </div>
          <div className="space-y-2">
            <div className="text-[10px] text-slate-400 uppercase">Potential Side Effects</div>
            {runbook.riskAssessment.potentialSideEffects.map((effect, index) => (
              <div key={index} className="text-xs text-slate-200">• {effect}</div>
            ))}
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase mb-2">Mitigation Strategies</div>
          <div className="space-y-2">
            {runbook.riskAssessment.mitigationStrategies.map((strategy, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 rounded-lg bg-emerald-950/20 border border-emerald-900/40 text-xs text-emerald-200"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{strategy}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
