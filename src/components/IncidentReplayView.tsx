import React, { useState } from 'react';
import {
  Play,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Activity,
  Database,
  Terminal,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText
} from 'lucide-react';
import { Incident, IncidentReplayResult } from '../types';
import { apiClient } from '../services/apiClient';

interface IncidentReplayViewProps {
  incident: Incident;
  onShowToast: (type: 'success' | 'warning' | 'error' | 'info', title: string, msg: string) => void;
  onGenerateRunbook: () => void;
}

export const IncidentReplayView: React.FC<IncidentReplayViewProps> = ({
  incident,
  onShowToast,
  onGenerateRunbook
}) => {
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayResult, setReplayResult] = useState<IncidentReplayResult | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const handleReplay = async () => {
    setIsReplaying(true);
    setReplayResult(null);
    try {
      const response = await apiClient.replayIncident(incident.id);
      setReplayResult(response.replay);
      onShowToast('success', 'Incident Replay Complete', `Replay ID: ${response.replay.replayId}`);
    } catch (error) {
      onShowToast('error', 'Replay Failed', 'Failed to replay incident');
    } finally {
      setIsReplaying(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    onShowToast('success', 'Copied', 'Text copied to clipboard');
  };

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-[#0e1626] to-[#0b101c] border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
              <Play className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-white tracking-tight">
                Incident Replay & Resolution Runbook
              </h1>
              <p className="text-xs text-slate-400">
                Replay incident conditions and generate automated resolution procedures
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleReplay}
            disabled={isReplaying}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-950/50 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isReplaying ? 'animate-spin' : ''}`} />
            <span>{isReplaying ? 'Replaying Incident...' : 'Replay Incident'}</span>
          </button>
          <button
            onClick={onGenerateRunbook}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-lg shadow-cyan-950/50 transition-all"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Generate Runbook</span>
          </button>
        </div>
      </div>

      {/* Replay Results */}
      {replayResult && (
        <div className="space-y-4">
          {/* Summary Card */}
          <div className={`p-6 rounded-2xl border-2 shadow-xl ${
            replayResult.status === 'success'
              ? 'bg-emerald-950/20 border-emerald-500/40'
              : replayResult.status === 'failed'
              ? 'bg-rose-950/20 border-rose-500/40'
              : 'bg-amber-950/20 border-amber-500/40'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                {replayResult.status === 'success' ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                ) : replayResult.status === 'failed' ? (
                  <XCircle className="w-6 h-6 text-rose-400" />
                ) : (
                  <AlertTriangle className="w-6 h-6 text-amber-400" />
                )}
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {replayResult.status === 'success' ? 'Replay Successful' : 
                     replayResult.status === 'failed' ? 'Replay Failed - Root Cause Reproduced' : 
                     'Partial Replay Results'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Replay ID: {replayResult.replayId} • {replayResult.timestamp}
                  </p>
                </div>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                replayResult.reproducedRootCause
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}>
                {replayResult.reproducedRootCause ? 'Root Cause Reproduced' : 'Root Cause Not Reproduced'}
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Replayed Requests</div>
                <div className="text-lg font-bold text-white">{replayResult.replayedRequests}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Successful</div>
                <div className="text-lg font-bold text-emerald-400">{replayResult.successfulRequests}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Failed</div>
                <div className="text-lg font-bold text-rose-400">{replayResult.failedRequests}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Confidence</div>
                <div className="text-lg font-bold text-cyan-400">{replayResult.confidence}%</div>
              </div>
            </div>
          </div>

          {/* Findings */}
          <div className="p-6 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white tracking-tight uppercase">
                  Replay Findings
                </h3>
              </div>
            </div>
            <div className="space-y-2">
              {replayResult.findings.map((finding, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-200"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{finding}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Expandable Details */}
          <div className="space-y-3">
            {/* Request Details */}
            <div className="p-4 rounded-xl bg-[#0B0F19] border border-slate-800">
              <button
                onClick={() => toggleSection('request')}
                className="flex items-center justify-between w-full text-left"
              >
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-purple-400" />
                  <span className="text-sm font-bold text-white">Request Details</span>
                </div>
                {expandedSection === 'request' ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              {expandedSection === 'request' && (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-slate-400">Endpoint:</span>
                      <span className="ml-2 font-mono text-cyan-300">{replayResult.details.endpoint}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Method:</span>
                      <span className="ml-2 font-mono text-white">{replayResult.details.method}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400 text-xs block mb-1">Sample Payload:</span>
                    <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto">
                      {JSON.stringify(replayResult.details.samplePayload, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>

            {/* Behavior Analysis */}
            <div className="p-4 rounded-xl bg-[#0B0F19] border border-slate-800">
              <button
                onClick={() => toggleSection('behavior')}
                className="flex items-center justify-between w-full text-left"
              >
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-amber-400" />
                  <span className="text-sm font-bold text-white">Behavior Analysis</span>
                </div>
                {expandedSection === 'behavior' ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              {expandedSection === 'behavior' && (
                <div className="mt-4 space-y-3">
                  <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-900/40">
                    <div className="text-[10px] text-emerald-400 font-semibold uppercase mb-1">Expected Behavior</div>
                    <div className="text-xs text-slate-200">{replayResult.details.expectedBehavior}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-rose-950/20 border border-rose-900/40">
                    <div className="text-[10px] text-rose-400 font-semibold uppercase mb-1">Actual Behavior</div>
                    <div className="text-xs text-slate-200">{replayResult.details.actualBehavior}</div>
                  </div>
                </div>
              )}
            </div>

            {/* Error Logs */}
            <div className="p-4 rounded-xl bg-[#0B0F19] border border-slate-800">
              <button
                onClick={() => toggleSection('logs')}
                className="flex items-center justify-between w-full text-left"
              >
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-rose-400" />
                  <span className="text-sm font-bold text-white">Error Logs</span>
                </div>
                {expandedSection === 'logs' ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
              {expandedSection === 'logs' && (
                <div className="mt-4">
                  <div className="space-y-2">
                    {replayResult.details.errorLogs.map((log, index) => (
                      <div
                        key={index}
                        className="flex items-start justify-between p-3 rounded-lg bg-rose-950/20 border border-rose-900/40 text-xs"
                      >
                        <span className="font-mono text-rose-200 flex-1">{log}</span>
                        <button
                          onClick={() => copyToClipboard(log)}
                          className="ml-2 p-1 rounded hover:bg-rose-900/30 text-rose-400 hover:text-white transition-colors"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!replayResult && !isReplaying && (
        <div className="p-12 rounded-2xl bg-[#0B0F19] border border-slate-800 text-center">
          <Play className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white mb-2">Ready to Replay Incident</h3>
          <p className="text-sm text-slate-400 mb-6">
            Click "Replay Incident" to simulate the incident conditions and verify the root cause
          </p>
          <button
            onClick={handleReplay}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-bold shadow-lg shadow-purple-950/50 transition-all"
          >
            <Play className="w-4 h-4" />
            <span>Start Incident Replay</span>
          </button>
        </div>
      )}
    </div>
  );
};
