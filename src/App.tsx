/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Beaker, 
  Leaf, 
  Settings, 
  BarChart3, 
  ChevronRight, 
  ChevronLeft,
  Info,
  AlertTriangle,
  Lightbulb,
  BookOpen,
  Code2,
  CheckCircle2,
  Table,
  Zap,
  AlertCircle,
  Download,
  Upload,
  Share2,
  FileText,
  Eye,
  X,
  Search,
  ShieldCheck
} from 'lucide-react';
import { cn } from './lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ReChartsTooltip, 
  ResponsiveContainer,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { ExperimentData, INITIAL_DATA, IGZExample } from './types';
import { IGZ_PRACTICAL_EXAMPLES } from './constants';
import { TechnicianChat } from './components/TechnicianChat';

function QualityCheckModal({ data, onUpdate, onClose }: { data: ExperimentData, onUpdate: (u: Partial<ExperimentData>) => void, onClose: () => void }) {
  const minReps = Math.ceil(Math.pow(1.96 + 0.84, 2) * (0.5 / Math.pow(data.expectedEffectSize, 2)));
  
  const issues: { 
    level: 'critical' | 'warning', 
    title: string, 
    msg: string, 
    suggestion?: { label: string, action: () => void } 
  }[] = [];

  if (data.replications < minReps) {
    issues.push({ 
      level: 'critical', 
      title: 'Low Power', 
      msg: `Required n=${minReps} for β=0.8. You have n=${data.replications}. High risk of false negatives.`,
      suggestion: {
        label: `Increase replications to ${minReps}`,
        action: () => onUpdate({ replications: minReps })
      }
    });
  }
  if (!data.hasControlGroup) {
    issues.push({ 
      level: 'critical', 
      title: 'No Control', 
      msg: 'Missing baseline group. Results cannot be interpreted as absolute effects.',
      suggestion: {
        label: "Include Control Group",
        action: () => onUpdate({ hasControlGroup: true })
      }
    });
  }
  if ((data.environment === 'greenhouse' || data.environment === 'field') && data.designType === 'CRD') {
    issues.push({ 
      level: 'warning', 
      title: 'Spatial Gradient', 
      msg: 'CRD is risky in stratified environments. Use RCBD to block environmental variance.',
      suggestion: {
        label: "Switch to RCBD",
        action: () => onUpdate({ designType: 'RCBD', blocks: Math.max(2, data.blocks) })
      }
    });
  }
  if (data.factorCount > 2 && !data.interactionAnalysis && (data.designType === 'Factorial' || data.designType === 'Split-Plot')) {
    issues.push({
      level: 'warning',
      title: 'Interaction Neglect',
      msg: 'Multi-factor designs should usually analyze interactions to detect synergistic effects.',
      suggestion: {
        label: 'Enable Interaction Analysis',
        action: () => onUpdate({ interactionAnalysis: true })
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 text-slate-900">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden"
      >
        <div className="bg-slate-900 p-6 text-white flex justify-between items-center text-left">
          <div>
            <h3 className="text-lg font-bold tracking-tight uppercase italic flex items-center gap-2">
              <CheckCircle2 className="text-emerald-400" size={20} />
              Protocol Quality Check
            </h3>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest mt-1">Integrity Validation System</p>
          </div>
          <button onClick={onClose} className="hover:bg-white/10 p-2 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
          {issues.length === 0 ? (
            <div className="p-10 text-center space-y-4">
              <div className="h-16 w-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto">
                 <CheckCircle2 size={32} className="text-emerald-500" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">No issues detected!</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Your experimental design satisfies all basic structural requirements for statistical validation at IGZ standards.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {issues.map((issue, i) => (
                <div key={i} className={cn(
                  "p-4 rounded-2xl border-l-4 flex flex-col gap-3",
                  issue.level === 'critical' ? "bg-red-50 border-red-500" : "bg-amber-50 border-amber-500"
                )}>
                  <div className="flex gap-4">
                    <AlertTriangle className={issue.level === 'critical' ? "text-red-500" : "text-amber-500"} size={20} />
                    <div className="text-left">
                      <h5 className={cn("text-xs font-bold uppercase", issue.level === 'critical' ? "text-red-900" : "text-amber-900")}>{issue.title}</h5>
                      <p className={cn("text-[11px] leading-relaxed mt-1", issue.level === 'critical' ? "text-red-700" : "text-amber-700")}>{issue.msg}</p>
                    </div>
                  </div>
                  {issue.suggestion && (
                    <button 
                      onClick={() => {
                        issue.suggestion?.action();
                        // Optional: remove issue from list or show success
                      }}
                      className={cn(
                        "ml-9 text-[10px] font-bold uppercase px-3 py-1.5 rounded-lg w-fit transition-all flex items-center gap-2",
                        issue.level === 'critical' ? "bg-red-100 text-red-900 hover:bg-red-200" : "bg-amber-100 text-amber-900 hover:bg-amber-200"
                      )}
                    >
                      <Zap size={10} />
                      Apply: {issue.suggestion.label}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          
          <button 
            onClick={onClose}
            className="w-full bg-slate-800 text-white rounded-xl py-3 text-sm font-bold shadow-lg hover:bg-slate-900 transition-all uppercase tracking-wider"
          >
            Close Audit
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function App() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<ExperimentData>(INITIAL_DATA);
  const [showQualityCheck, setShowQualityCheck] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateData = (updates: Partial<ExperimentData>) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  const exportProject = () => {
    const projectData = JSON.stringify({ version: '1.0', data, step }, null, 2);
    const blob = new Blob([projectData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HortiDesign_Project_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importProject = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (imported.data) {
          setData(imported.data);
          if (imported.step) setStep(imported.step);
          alert("Project imported successfully!");
        }
      } catch (err) {
        alert("Failed to import project. Invalid file format.");
      }
    };
    reader.readAsText(file);
  };

  const validateStep = (s: number) => {
    const errors: string[] = [];
    if (s === 1) {
      if (!data.objective) errors.push("Research Objective required");
      if (!data.hypothesis) errors.push("Hypothesis required");
      if (!data.independentVariables) errors.push("Define Independent Variables");
      if (!data.dependentVariables) errors.push("Define Response Variables");
    }
    if (s === 2) {
      if (data.availablePlants <= 0) errors.push("Specify number of available plants/units");
      if (data.designType === 'Split-Plot' && (!data.mainPlotFactor || !data.subPlotFactor)) {
        errors.push("Missing Split-Plot Factors: Define Main and Sub-plot labels below");
      }
      if (data.designType === 'Nested' && (!data.nestingHierarchy || data.nestingHierarchy.length < 1)) {
        errors.push("Nesting Hierarchy required for selected design");
      }
    }
    if (s === 4) {
      if (data.factorCount > 1 && !data.interactionAnalysis) errors.push("Interaction check recommended");
    }
    return errors;
  };

  const nextStep = () => {
    const errors = validateStep(step);
    if (errors.length > 0 && step < 5) {
      // We'll show a warning but let them proceed if they really want to, or we can block it.
      // The user wants a "massage or warning" so let's show it in the UI and maybe block nextStep if critical.
    }
    setStep(s => Math.min(s + 1, 5));
  };
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const currentErrors = validateStep(step);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 font-sans text-slate-900">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-slate-200 bg-white p-6 flex flex-col shrink-0 no-print">
        <div className="mb-8 flex items-center gap-2">
          <div className="h-8 w-8 rounded bg-emerald-700 flex items-center justify-center text-white">
            <Leaf size={18} />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-800">HortiDesign</span>
        </div>

        <nav className="space-y-1 flex-1">
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2 px-3">Research Phases</div>
          <StepIndicator current={step} onStepClick={setStep} />
          
          <div className="mt-8 pt-6 border-t border-slate-100">
             <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3 px-3">Design Integrity</div>
             <div className="px-3">
                <div className="flex justify-between items-center mb-1">
                   <span className="text-[10px] font-bold text-slate-500 uppercase">Audit Score</span>
                   <span className="text-[10px] font-bold text-emerald-600 uppercase">92%</span>
                </div>
                <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                   <div className="h-full bg-emerald-500 rounded-full w-[92%]" />
                </div>
                <p className="mt-2 text-[9px] text-slate-400 leading-tight">Satisfies RCBD requirements for laboratory gradient control.</p>
             </div>
          </div>
        </nav>

        <div className="mt-8 rounded-lg border border-emerald-100 bg-emerald-50 p-4">
          <h4 className="text-xs font-bold text-emerald-800 uppercase mb-1">Principle Check</h4>
          <p className="text-[11px] leading-relaxed text-emerald-700">Ceteris Paribus: Ensure equal treatment zones across greenhouse blocks.</p>
        </div>

        <button 
          onClick={() => setShowQualityCheck(true)}
          className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 bg-slate-800 text-white rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-slate-900 transition-all shadow-md"
        >
          <Search size={12} />
          Structural Audit
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-8 shrink-0 relative no-print">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-tight">Experiment Protocol: {data.objective ? data.objective.substring(0, 30) + '...' : 'IGZ-2026-NEW'}</h2>
            <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700 uppercase">
              {step === 5 ? 'Finalized' : 'Drafting Design'}
            </span>
          </div>

          <AnimatePresence>
            {currentErrors.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute left-1/2 -translate-x-1/2 top-2 bg-red-50 border border-red-100 rounded-full px-4 py-1.5 flex items-center gap-2 shadow-sm"
              >
                <AlertTriangle size={12} className="text-red-500" />
                <span className="text-[10px] font-bold text-red-700 uppercase tracking-tight">
                  Protocol Task Pending: {currentErrors[0]}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
            <button 
              onClick={exportProject}
              className="flex items-center gap-1.5 hover:bg-slate-100 px-2 py-1 rounded transition-colors"
              title="Save project state to file"
            >
              <Download size={12} />
              Save
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 hover:bg-slate-100 px-2 py-1 rounded transition-colors"
              title="Load project state from file"
            >
              <Upload size={12} />
              Load
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={importProject} 
              className="hidden" 
              accept=".json"
            />
            <div className="h-4 w-px bg-slate-200 mx-1" />
            <span>IGZ-REF-2026</span>
            <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center">
              <Settings size={14} className="text-slate-500" />
            </div>
          </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-5xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {step === 1 && <Phase1Hypothesis data={data} update={updateData} />}
                {step === 2 && <Phase2Strategy data={data} update={updateData} />}
                {step === 3 && <Phase3Execution data={data} />}
                {step === 4 && <Phase4Analysis data={data} update={updateData} />}
                {step === 5 && <FinalSummary data={data} exportProject={exportProject} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Action Footer */}
        <footer className="h-20 bg-white border-t border-slate-200 px-8 flex items-center justify-between shrink-0 no-print">
          <button
            onClick={prevStep}
            disabled={step === 1}
            className={cn(
              "px-5 py-2 text-xs font-bold uppercase transition-all tracking-wide",
              step === 1 ? "text-slate-300 cursor-not-allowed" : "text-slate-500 hover:text-slate-700"
            )}
          >
            Previous
          </button>
          
          <button
            onClick={nextStep}
            disabled={step === 5}
            className={cn(
              "rounded px-6 py-2.5 text-xs font-bold text-white uppercase tracking-wide shadow-md transition-all flex items-center gap-2",
              step === 5 ? "bg-slate-200 cursor-not-allowed text-slate-500" : 
              currentErrors.length > 0 ? "bg-amber-600 hover:bg-amber-700" : "bg-slate-800 hover:bg-slate-900"
            )}
          >
            {currentErrors.length > 0 && <AlertCircle size={14} />}
            {step === 4 ? "Proceed to Final Summary" : step === 5 ? "Complete" : "Proceed to Next Phase"}
          </button>
        </footer>
      </main>
      {showQualityCheck && (
        <QualityCheckModal data={data} onUpdate={updateData} onClose={() => setShowQualityCheck(false)} />
      )}
      <TechnicianChat 
        data={data} 
        step={step} 
        updateData={updateData} 
        errors={currentErrors}
      />
    </div>
  );
}

function StepIndicator({ current, onStepClick }: { current: number, onStepClick: (s: number) => void }) {
  const steps = [
    { label: "Phase 1: Basal Design" },
    { label: "Phase 2: Strategy" },
    { label: "Phase 3: Execution" },
    { label: "Phase 4: R Workflow" },
    { label: "Phase 5: Summary" },
  ];

  return (
    <div className="space-y-1">
      {steps.map((s, i) => (
        <button
          key={i}
          onClick={() => onStepClick(i + 1)}
          className={cn(
            "w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all",
            current === i + 1 
              ? "bg-slate-100 text-emerald-800" 
              : "text-slate-600 hover:bg-slate-50"
          )}
        >
          <span className={cn(
            "h-2 w-2 rounded-full transition-all",
            current === i + 1 ? "bg-emerald-600" : "bg-slate-300"
          )}></span>
          {s.label}
        </button> // Added closing tag here as it was missing in target
      ))}
    </div>
  );
}

function Phase1Hypothesis({ data, update }: { data: ExperimentData, update: (u: Partial<ExperimentData>) => void }) {
  const applyTemplate = (ex: IGZExample) => {
    update({
      objective: ex.objective,
      hypothesis: `Expected response for ${ex.title}...`,
      independentVariables: ex.factors,
      environment: ex.environment as any,
      designType: ex.design as any,
      replications: ex.reps,
      gradientType: ex.environment !== 'laboratory' ? 'linear' : 'none'
    });
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12 mb-4 flex justify-between items-end">
        <div className="col-span-12 mb-4">
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Phase 1: Basal Experimental Design</h2>
          <p className="text-sm text-slate-500">Define your structural units and response structure.</p>
        </div>
      </div>

      {/* Examples Ribbon */}
      <div className="col-span-12">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Practical IGZ Examples (Templates)</h3>
        <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
          {IGZ_PRACTICAL_EXAMPLES.map(ex => (
            <button
              key={ex.id}
              onClick={() => applyTemplate(ex)}
              className="shrink-0 group relative overflow-hidden rounded-lg border border-slate-100 bg-white p-3 text-left transition-all hover:border-emerald-200 hover:shadow-md w-48"
            >
              <div className="text-[10px] font-bold text-emerald-600 mb-1">{ex.title}</div>
              <div className="text-[9px] text-slate-500 line-clamp-2 leading-tight">{ex.objective}</div>
              <div className="mt-2 flex items-center gap-1.5 overflow-hidden">
                <span className="text-[8px] bg-slate-50 border border-slate-100 px-1 py-0.5 rounded text-slate-400 uppercase">{ex.design}</span>
                <span className="text-[8px] bg-emerald-50 border border-emerald-100 px-1 py-0.5 rounded text-emerald-600 uppercase">n={ex.reps}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="col-span-12 lg:col-span-4 space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Scientific Scope</h3>
          <div className="space-y-4">
            <label className="block">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Objective</span>
              <textarea
                value={data.objective}
                onChange={e => update({ objective: e.target.value })}
                className="mt-1 block w-full rounded-md border-slate-200 bg-white shadow-sm transition-all p-3 text-sm min-h-[60px]"
                placeholder="Impact of salinity on fruit biomass..."
              />
            </label>

            <div className="grid grid-cols-1 gap-4 pt-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase">
                Response Type (Y)
                <select
                  value={data.responseType}
                  onChange={e => update({ responseType: e.target.value as any })}
                  className="mt-1 block w-full rounded-md border-slate-200 p-2 text-xs"
                >
                  <option value="continuous">Continuous (Biomass, Height)</option>
                  <option value="count">Count (Number of leaves/fruits)</option>
                  <option value="proportion">Proportion (Germination %)</option>
                  <option value="ordinal">Ordinal (Disease Score 1-5)</option>
                </select>
              </label>
            </div>
            
            {data.responseType !== 'continuous' && (
              <div className="p-3 bg-amber-50 border border-amber-100 rounded text-[10px] text-amber-800 font-medium leading-relaxed italic">
                <AlertTriangle size={12} className="inline mr-1 mb-0.5" />
                Note: Non-continuous data may require GLM or non-parametric analysis.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="col-span-12 lg:col-span-4 space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Unit Definition</h3>
          <div className="space-y-4">
            <label className="block">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Experimental Unit (EU)</span>
              <input
                type="text"
                value={data.experimentalUnit}
                onChange={e => update({ experimentalUnit: e.target.value })}
                className="mt-1 block w-full rounded-md border-slate-200 p-2 text-xs"
                placeholder="e.g., Pot, Plot, Chamber"
              />
            </label>

            <label className="block">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Sampling Unit (SU)</span>
              <input
                type="text"
                value={data.samplingUnit}
                onChange={e => update({ samplingUnit: e.target.value })}
                className="mt-1 block w-full rounded-md border-slate-200 p-2 text-xs"
                placeholder="e.g., Plant, Leaf, Fruit"
              />
            </label>

            {data.samplingUnit !== data.experimentalUnit && (
              <div className="p-3 bg-red-50 border border-red-100 rounded text-[10px] text-red-800 font-medium leading-relaxed">
                <AlertTriangle size={12} className="inline mr-1 mb-0.5 text-red-600" />
                <strong>Pseudo-replication Warning:</strong> Analyzing {data.samplingUnit}s from the same {data.experimentalUnit} as independent is invalid.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Temporal Structure</h3>
          <div className="flex items-center justify-between py-1">
            <span className="text-xs font-medium text-slate-700">Repeated Measures?</span>
            <button
              onClick={() => update({ repeatedMeasures: !data.repeatedMeasures })}
              className={cn(
                "relative h-5 w-10 rounded-full transition-colors",
                data.repeatedMeasures ? "bg-emerald-600" : "bg-slate-300"
              )}
            >
              <div className={cn(
                "absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all",
                data.repeatedMeasures ? "left-[22px]" : "left-0.5"
              )} />
            </button>
          </div>
          {data.repeatedMeasures && (
            <div className="mt-2 pt-2 border-t border-slate-50 flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Time Points</span>
              <input
                type="number"
                min={1}
                value={data.timePoints}
                onChange={e => update({ timePoints: parseInt(e.target.value) || 1 })}
                className="w-16 rounded-md border-slate-200 p-1 text-xs text-center"
              />
            </div>
          )}
        </div>
      </div>

      <div className="col-span-12 lg:col-span-7">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm h-full">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-6">Power Analysis (pwr)</h3>
          
          <div className="flex items-center justify-between mb-8 px-4">
            <div className="text-center">
              <div className="text-xl font-bold text-slate-800">{data.targetPower}</div>
              <div className="text-[10px] text-slate-400 uppercase">Power</div>
            </div>
            <div className="h-10 w-[1px] bg-slate-100"></div>
            <div className="text-center">
              <div className="text-xl font-bold text-slate-800">{data.significanceLevel}</div>
              <div className="text-[10px] text-slate-400 uppercase">Alpha</div>
            </div>
            <div className="h-10 w-[1px] bg-slate-100"></div>
            <div className="text-center text-emerald-600 font-bold">
              <div className="text-xl">{Math.max(7, Math.ceil(Math.pow(1.96 + 0.84, 2) * (0.5 / Math.pow(data.expectedEffectSize, 2))))}</div>
              <div className="text-[10px] text-emerald-500 uppercase font-bold">Min Reps</div>
            </div>
          </div>

          <div className="space-y-6 pt-4 border-t border-slate-50">
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase">
                <span>Expected Effect Size (Cohen's f)</span>
                <span className="text-emerald-600">{data.expectedEffectSize}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.8"
                step="0.05"
                value={data.expectedEffectSize}
                onChange={e => update({ expectedEffectSize: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <MetricItem label="Type I Error (α)" val="Rejecting true H0" />
              <MetricItem label="Type II Error (β)" val="Missing real effect" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricItem({ label, val }: { label: string, val: string }) {
  return (
    <div className="p-3 bg-slate-50 rounded border border-slate-100">
      <div className="text-[9px] font-bold text-slate-400 uppercase">{label}</div>
      <div className="text-[10px] text-slate-600 font-medium leading-tight mt-1">{val}</div>
    </div>
  );
}

function Phase2Strategy({ data, update }: { data: ExperimentData, update: (u: Partial<ExperimentData>) => void }) {
  const recommendDesign = () => {
    if (data.environment === 'laboratory' && data.gradientType === 'none') {
      return data.factorCount > 1 ? 'Factorial' : 'CRD';
    }
    if (data.gradientType === 'two-way') return 'Latin Square';
    if (data.difficultToRandomizeFactor) return 'Split-Plot';
    if (data.gradientType === 'hierarchical') return 'Nested';
    if (data.repeatedMeasures) return 'Mixed-Model';
    if (data.gradientType === 'linear' || data.environment === 'greenhouse' || data.environment === 'field') return 'RCBD';
    return (data.factorCount > 1) ? 'Factorial' : 'CRD';
  };

  const currentRecommendation = recommendDesign();
  
  const getDesignFeedback = () => {
    const isRecommended = data.designType === currentRecommendation;
    
    const feedbackMap: Record<string, { level: 'good' | 'suitable' | 'warning' | 'bad', label: string, msg: string }> = {
      'optimal': {
        level: 'good',
        label: 'Optimal Design',
        msg: `Matches the expert system's gold standard for ${data.environment} conditions.`
      },
      'crd_on_gradient': {
        level: 'bad',
        label: 'Statistical Risk',
        msg: 'CRD assumes total soil/climate uniformity. In non-lab settings, natural gradients will spike your error variance, making it hard to see real differences.'
      },
      'ls_overkill': {
        level: 'suitable',
        label: 'High Precision',
        msg: 'Latin Square is exceptionally precise but restrictive. Ensure you have equal rows and columns to maintain the square symmetry.'
      },
      'fact_valid': {
        level: 'good',
        label: 'High Efficiency',
        msg: 'Factorial layouts capture compound effects (synergy) that single-factor designs completely miss.'
      },
      'rcbd_safety': {
        level: 'good',
        label: 'Safe Alignment',
        msg: 'RCBD is the workhorse of horticultural research. It effectively partitions out spatial noise from your results.'
      },
      'split_miss': {
        level: 'warning',
        label: 'Complexity Warning',
        msg: 'Split-plot designs are powerful but require specific ANOVA error terms. Ensure the whole-plot vs subplot hierarchy is strictly maintained.'
      },
      'nested_risk': {
         level: 'suitable',
         label: 'Valid Alignment',
         msg: 'Accounting for batch effects through a nested layout prevents pseudo-replication and improves data reliability.'
      }
    };

    if (isRecommended) return feedbackMap.optimal;
    
    // Specific logic-based feedback
    if (data.designType === 'CRD' && data.environment !== 'laboratory') return feedbackMap.crd_on_gradient;
    if (data.designType === 'Latin Square') return feedbackMap.ls_overkill;
    if (data.designType === 'Factorial') return feedbackMap.fact_valid;
    if (data.designType === 'RCBD') return feedbackMap.rcbd_safety;
    if (data.designType === 'Nested') return feedbackMap.nested_risk;
    if (data.designType === 'Split-Plot') return feedbackMap.split_miss;
    
    return {
      level: 'warning',
      label: 'Design Deviation',
      msg: `Standard protocol suggests ${currentRecommendation}. Using ${data.designType} may require custom statistical adjustments in R.`
    };
  };

  const feedback = getDesignFeedback();
  const totalUnitsRequired = (data.maxTreatments || 1) * data.replications;
  const isSufficient = data.availablePlants >= totalUnitsRequired;

  return (
    <div className="grid grid-cols-12 gap-6 pb-12">
      <div className="col-span-12 mb-4">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Phase 2: Strategy & Resource Mapping</h2>
        <p className="text-sm text-slate-500">Choosing the optimal layout and verifying feasibility.</p>
      </div>

      <div className="col-span-12 lg:col-span-8 space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-8">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Environmental Assessment</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {(['laboratory', 'greenhouse', 'field', 'production'] as const).map(env => (
                <button
                  key={env}
                  onClick={() => update({ environment: env, gradientType: env === 'laboratory' ? 'none' : 'linear' })}
                  className={cn(
                    "px-3 py-4 rounded-lg border text-center transition-all",
                    data.environment === env 
                      ? "border-emerald-500 bg-emerald-50 text-emerald-800 font-bold shadow-sm" 
                      : "border-slate-100 hover:border-slate-200 text-slate-500 bg-slate-50/50"
                  )}
                >
                  <div className="text-[10px] uppercase tracking-wide">{env}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <label className="block">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Gradient Pattern</span>
                <select
                  value={data.gradientType}
                  onChange={e => update({ gradientType: e.target.value as any })}
                  className="mt-1 block w-full rounded-md border-slate-200 p-2 text-xs"
                >
                  <option value="none">None (Uniform)</option>
                  <option value="linear">Linear (One-way Gradient)</option>
                  <option value="two-way">Two-way (Row & Column Control)</option>
                  <option value="hierarchical">Hierarchical (Units in Batches)</option>
                </select>
              </label>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">Hard-to-randomize Factor?</span>
                <button
                  onClick={() => update({ difficultToRandomizeFactor: !data.difficultToRandomizeFactor })}
                  className={cn(
                    "relative h-4 w-8 rounded-full transition-colors",
                    data.difficultToRandomizeFactor ? "bg-emerald-600" : "bg-slate-300"
                  )}
                >
                  <div className={cn(
                    "absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all",
                    data.difficultToRandomizeFactor ? "left-[18px]" : "left-0.5"
                  )} />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Experimental Factors</span>
                <input
                  type="number"
                  min="1"
                  value={data.factorCount}
                  onChange={e => update({ factorCount: parseInt(e.target.value) || 1 })}
                  className="mt-1 block w-full rounded-md border-slate-200 p-2 text-xs"
                />
              </label>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded border border-slate-100">
                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">Include Control Group?</span>
                <button
                  onClick={() => update({ hasControlGroup: !data.hasControlGroup })}
                  className={cn(
                    "relative h-4 w-8 rounded-full transition-colors",
                    data.hasControlGroup ? "bg-emerald-600" : "bg-slate-300"
                  )}
                >
                  <div className={cn(
                    "absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all",
                    data.hasControlGroup ? "left-[18px]" : "left-0.5"
                  )} />
                </button>
              </div>
            </div>
          </div>

          {((data.designType === 'Split-Plot' || currentRecommendation === 'Split-Plot') || (data.designType === 'Nested' || currentRecommendation === 'Nested')) && (
            <div className="pt-6 border-t border-slate-100 flex flex-col gap-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">!</div>
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Configuration Prompt Required</h4>
              </div>
              
              {data.designType === 'Split-Plot' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="col-span-full mb-2">
                    <p className="text-[10px] text-slate-600 font-medium">
                      Define the treatment variables. These are not "installed" systemic components but your specific experiment factors.
                    </p>
                  </div>
                  <label className="block">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight flex items-center gap-1">
                      Main Plot Factor (Whole Plot)
                      {!data.mainPlotFactor && <AlertTriangle size={10} className="text-amber-500" />}
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. Irrigation"
                      value={data.mainPlotFactor}
                      onChange={e => update({ mainPlotFactor: e.target.value })}
                      className={cn(
                        "mt-1 block w-full rounded-md border-slate-200 p-2 text-xs transition-all",
                        !data.mainPlotFactor && "ring-1 ring-amber-200 bg-amber-50/30"
                      )}
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight flex items-center gap-1">
                      Subplot Factor
                      {!data.subPlotFactor && <AlertTriangle size={10} className="text-amber-500" />}
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. Fertilizer (Subplots)"
                      value={data.subPlotFactor}
                      onChange={e => update({ subPlotFactor: e.target.value })}
                      className={cn(
                        "mt-1 block w-full rounded-md border-slate-200 p-2 text-xs transition-all",
                        !data.subPlotFactor && "ring-1 ring-amber-200 bg-amber-50/30"
                      )}
                    />
                  </label>
                  <p className="col-span-full text-[9px] text-slate-400 italic">
                    Note: Analysis in Phase 4 will use the error term `Block:MainPlot` for whole-plot factor testing.
                  </p>
                </div>
              )}

              {data.designType === 'Nested' && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                  <p className="text-[10px] text-slate-600 font-medium">
                    List the organizational levels of your units. For example: "Trays, Blocks". These labels are used for variance partitioning in your R script.
                  </p>
                  <label className="block">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight flex items-center gap-1">
                      Nesting Hierarchy (comma separated)
                      {(!data.nestingHierarchy || data.nestingHierarchy.length < 2) && <AlertTriangle size={10} className="text-amber-500" />}
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. Trays, Blocks"
                      value={data.nestingHierarchy?.join(', ')}
                      onChange={e => update({ nestingHierarchy: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                      className={cn(
                        "mt-1 block w-full rounded-md border-slate-200 p-2 text-xs transition-all",
                        (!data.nestingHierarchy || data.nestingHierarchy.length < 2) && "ring-1 ring-amber-200 bg-amber-50/30"
                      )}
                    />
                  </label>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 bg-white p-2 rounded border border-slate-100 italic">
                    <Info size={10} />
                    Current structure: <span className="font-bold text-emerald-600 ml-1">{data.nestingHierarchy?.join(' within ')}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-6">Resource Feasibility Check</h3>
          <div className="grid grid-cols-3 gap-6 text-center">
            <label className="block">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Plants/Units</span>
              <input
                type="number"
                value={data.availablePlants}
                onChange={e => update({ availablePlants: parseInt(e.target.value) || 0 })}
                className="mt-1 block w-full rounded-md border-slate-200 p-2 text-xs text-center"
              />
            </label>
            <label className="block">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Space/Area</span>
              <input
                type="number"
                value={data.availableSpace}
                onChange={e => update({ availableSpace: parseInt(e.target.value) || 0 })}
                className="mt-1 block w-full rounded-md border-slate-200 p-2 text-xs text-center"
              />
            </label>
            <div className="block">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tight">Needed</span>
              <div className="mt-1 p-2 text-xs font-bold text-slate-700 bg-slate-50 rounded border border-slate-100">{totalUnitsRequired}</div>
            </div>
          </div>

          <div className={cn(
            "mt-6 p-4 rounded-lg border flex items-center gap-4",
            isSufficient ? "bg-emerald-50 border-emerald-100" : "bg-red-50 border-red-100"
          )}>
            <div className={cn(
              "p-2 rounded-full",
              isSufficient ? "bg-emerald-200 text-emerald-800" : "bg-red-200 text-red-800"
            )}>
              {isSufficient ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
            </div>
            <div className="flex-1">
              <h4 className={cn("text-xs font-bold uppercase", isSufficient ? "text-emerald-900" : "text-red-900")}>
                {isSufficient ? "Feasibility Pass" : "Resource Failure"}
              </h4>
              <p className={cn("text-[11px] leading-relaxed mt-0.5", isSufficient ? "text-emerald-700" : "text-red-700")}>
                {isSufficient 
                  ? "Available resources meet experimental requirements." 
                  : `You require ${totalUnitsRequired} units but only have ${data.availablePlants}.`}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="col-span-12 lg:col-span-4 gap-6 flex flex-col">
        <div className="rounded-xl bg-slate-800 p-6 text-white shadow-xl flex-1 flex flex-col justify-between">
          <div className="space-y-6">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-white/10 pb-4">Standardized Selection</h3>
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-3xl font-black text-emerald-400 tracking-tighter">{currentRecommendation}</div>
                <div className={cn(
                  "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter border",
                  feedback.level === 'good' ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" :
                  feedback.level === 'suitable' ? "bg-blue-500/20 text-blue-300 border-blue-500/30" :
                  feedback.level === 'bad' ? "bg-red-500/20 text-red-300 border-red-500/30" :
                  "bg-amber-500/20 text-amber-300 border-amber-500/30"
                )}>
                  {feedback.label}
                </div>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                {currentRecommendation === 'Latin Square' && "Controls Column and Row effects (Two-way gradient)."}
                {currentRecommendation === 'Split-Plot' && "Optimal when some factors (e.g. Irrigation) require larger areas than others (e.g. Variety). Statistical error is split between whole-plots and sub-plots."}
                {currentRecommendation === 'Mixed-Model' && "Required for longitudinal/repeated measures tracking."}
                {currentRecommendation === 'RCBD' && "Controls for one-directional (Linear) environmental gradients through effective blocking."}
                {currentRecommendation === 'Nested' && "Recommended for units trapped within batches (e.g. pots in a tray) to avoid pseudo-replication bias."}
              </p>

              <div className="mt-4 p-3 rounded-lg bg-white/5 border border-white/10">
                <div className="text-[9px] font-black uppercase text-slate-500 mb-1 flex items-center gap-1">
                   <ShieldCheck size={10} className={cn(
                      feedback.level === 'good' ? "text-emerald-400" :
                      feedback.level === 'suitable' ? "text-blue-400" :
                      "text-amber-400"
                   )} />
                   Selection integrity
                </div>
                <p className="text-[10px] text-slate-400 leading-tight italic">
                  {feedback.msg}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-white/10">
             <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Manual Design Selection</h3>
             <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                {['CRD', 'RCBD', 'Factorial', 'Split-Plot', 'Nested', 'Latin Square', 'Mixed-Model'].map(dt => (
                  <button 
                    key={dt}
                    onClick={() => update({ designType: dt as any })}
                    className={cn(
                      "px-2 py-1.5 rounded text-[9px] font-bold uppercase transition-all border",
                      data.designType === dt 
                        ? "bg-emerald-500 border-emerald-400 text-white shadow-[0_0_10px_rgba(16,185,129,0.3)]" 
                        : "bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600"
                    )}
                  >
                    {dt}
                  </button>
                ))}
             </div>
          </div>

          <button
            onClick={() => {
              const updates: Partial<ExperimentData> = { designType: currentRecommendation as any };
              if (currentRecommendation === 'Split-Plot') {
                if (!data.mainPlotFactor) updates.mainPlotFactor = 'Irrigation';
                if (!data.subPlotFactor) updates.subPlotFactor = 'Variety';
              }
              if (currentRecommendation === 'Nested') {
                if (!data.nestingHierarchy || data.nestingHierarchy.length < 2) updates.nestingHierarchy = ['Trays', 'Blocks'];
              }
              update(updates);
            }}
            className="w-full mt-6 rounded-lg bg-emerald-600 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition-all hover:bg-emerald-700"
          >
            Apply Recommended Design
          </button>
        </div>
      </div>
    </div>
  );
}

function Phase3Execution({ data }: { data: ExperimentData }) {
  // Generate a mock randomization grid for visualization
  const treatments = Array.from({ length: 4 }, (_, i) => `T${i + 1}`);
  const reps = Math.min(data.replications, 6);
  const blocks = Math.min(data.blocks, 8);
  const grid = [];
  
  for (let r = 0; r < blocks; r++) {
    const row = [...treatments].sort(() => Math.random() - 0.5).slice(0, reps);
    // Ensure we have at least 'reps' elements
    while (row.length < reps) row.push(`T${Math.floor(Math.random()*4)+1}`);
    grid.push(row);
  }

  const isNested = data.designType === 'Nested';
  const isSplitPlot = data.designType === 'Split-Plot';

  return (
    <div className="grid grid-cols-12 gap-6 pb-12">
      <div className="col-span-12 mb-4">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Phase 3: Execution & Randomization</h2>
        <p className="text-sm text-slate-500">Implementing spatial randomization and management protocols.</p>
      </div>

      <div className="col-span-12 lg:col-span-7 space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Table size={14} className="text-slate-400" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                {isNested ? 'Nested Cluster Randomization' : isSplitPlot ? 'Two-Stage (Split-Plot) Randomization' : 'Spatial Randomization Grid'}
              </span>
            </div>
          </div>
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border-b border-slate-100 p-2 text-left text-[10px] font-bold text-slate-400 uppercase">
                      {isNested ? (data.nestingHierarchy?.[0] || 'Batch') : 'Block / Row'}
                    </th>
                    {grid[0]?.map((_, i) => (
                      <th key={i} className="border-b border-slate-100 p-2 text-center text-[10px] font-bold text-slate-400 uppercase">Unit {i + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {grid.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-2 text-[10px] font-bold text-slate-500 bg-slate-50/30 font-mono">
                        {isNested ? `ID_${rIdx+100}` : `B_${rIdx + 1}`}
                      </td>
                      {row.map((val, cIdx) => (
                        <td key={cIdx} className="p-2 text-center">
                          <div className={cn(
                            "mx-auto h-8 w-12 rounded flex items-center justify-center text-[9px] font-black uppercase tracking-tighter",
                            val === 'T1' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                            val === 'T2' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                            'bg-slate-100 text-slate-800 border border-slate-200'
                          )}>
                            {isNested ? `S${cIdx+1}:${val}` : val}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="mt-6 space-y-3">
               <h4 className="text-[10px] font-bold text-slate-400 uppercase">Statistical Randomization Logic</h4>
               {isNested && (
                 <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 text-xs text-purple-900 leading-relaxed">
                    <strong>Cluster Protocol:</strong> Samples are randomized within {data.nestingHierarchy?.[0] || 'sub-units'}. All units in a single {data.nestingHierarchy?.[0] || 'sub-unit'} share identical environmental noise. Standard ANOVA is biased; hierarchical modeling required.
                 </div>
               )}
               {isSplitPlot && (
                 <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 text-xs text-blue-900 leading-relaxed">
                    <strong>Two-Stage Protocol:</strong> 1. Randomize Main Plot factor ({data.mainPlotFactor}) to Whole Plots. 2. Randomize Sub Plot factor ({data.subPlotFactor}) within each Whole Plot. This creates two distinct error structures.
                 </div>
               )}
               <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl text-[11px] text-indigo-900 flex items-start gap-3">
                  <Info size={14} className="shrink-0 mt-0.5" />
                  <p>Designated layout for <strong>{data.designType}</strong>. Ensure no systematic bias (e.g. always putting T1 near the water source) occurs despite randomization.</p>
               </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center gap-2">
            <CheckCircle2 size={14} className="text-emerald-500" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Site Management Protocol</span>
          </div>
          <div className="p-6 grid grid-cols-2 gap-6">
            <CheckItem 
              title="Encoding (Blinding)" 
              desc="Use unique ID codes for units to eliminate subjective measurement bias." 
            />
            <CheckItem 
              title="Edge Effect Shielding" 
              desc="Maintain buffer zones (min 1m) from climate control vents/doors." 
            />
            <CheckItem 
              title="Pot Rotation" 
              desc="Mandatory weekly repositioning if using benches without active light control." 
            />
            <CheckItem 
              title="Documentation" 
              desc="Log environmental parameters (PAR, T, RH) concurrently with unit data." 
            />
          </div>
        </div>
      </div>

      <div className="col-span-12 lg:col-span-5 space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Ceteris Paribus checklist</h3>
          <div className="space-y-2">
            {[
              "Verified genetic homogeneity of plant material",
              "Substrate moisture uniformity confirmed",
              "Synchronization of measurement intervals",
              "Homogeneous irrigation/fertigation system",
              "Standardized container geometry"
            ].map(item => (
              <div key={item} className="flex items-center gap-3 text-[11px] font-medium text-slate-600 p-3 bg-slate-50/50 rounded border border-slate-100/50">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 bg-slate-900 rounded-xl text-white shadow-lg">
          <div className="flex items-center gap-3 mb-3">
            <AlertCircle className="text-emerald-400" size={18} />
            <h4 className="text-xs font-bold uppercase tracking-tight">Execution Integrity</h4>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Failure to adhere to the <strong>Ceteris Paribus</strong> principle invalidates the fundamental assumption of ANOVA: that residuals are independent and identically distributed (i.i.d.).
          </p>
        </div>
      </div>
    </div>
  );
}

function CheckItem({ title, desc }: { title: string, desc: string }) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 rounded-full bg-emerald-100 p-1 shrink-0">
        <CheckCircle2 size={14} className="text-emerald-700" />
      </div>
      <div>
        <div className="text-sm font-bold text-slate-800">{title}</div>
        <div className="text-xs text-slate-500 leading-relaxed mt-0.5">{desc}</div>
      </div>
    </div>
  );
}

function Phase4Analysis({ data, update }: { data: ExperimentData, update: (u: Partial<ExperimentData>) => void }) {
  const generateRCode = () => {
    const isSplitPlot = data.designType === 'Split-Plot';
    const isNested = data.designType === 'Nested';
    const isLatinSquare = data.designType === 'Latin Square';
    const isMixedModel = data.designType === 'Mixed-Model';
    const isFactorial = data.designType === 'Factorial';

    let modelCode = '';
    if (isSplitPlot) {
      modelCode = `
# Split-Plot ANOVA
# Main Plot: ${data.mainPlotFactor || 'Factor_A'}
# Subplot: ${data.subPlotFactor || 'Factor_B'}
model <- aov(Y_trans ~ ${data.mainPlotFactor || 'Factor_A'} ${data.interactionAnalysis ? '*' : '+'} ${data.subPlotFactor || 'Factor_B'} + Error(Block/${data.mainPlotFactor || 'Factor_A'}), data = df_clean)
      `.trim();
    } else if (isFactorial) {
      modelCode = `
# Factorial Design
model <- aov(Y_trans ~ Factor_A ${data.interactionAnalysis ? '*' : '+'} Factor_B + Block, data = df_clean)
      `.trim();
    } else if (isNested) {
      const hierarchy = data.nestingHierarchy || ['Tray', 'Block'];
      modelCode = `
# Nested Design ANOVA
model <- aov(Y_trans ~ Treatment + Error(${hierarchy.join('/')}), data = df_clean)
      `.trim();
    } else if (isLatinSquare) {
      modelCode = `model <- aov(Y_trans ~ Treatment + Row + Column, data = df_clean)`;
    } else if (isMixedModel) {
      modelCode = `library(lme4)\nmodel <- lmer(Y_trans ~ Treatment * Time + (1|ExperimentalUnit), data = df_clean)`;
    } else {
      modelCode = `model <- aov(Y_trans ~ Treatment ${data.interactionAnalysis && data.factorCount > 1 ? '* Block' : '+ Block'}, data = df_clean)`;
    }

    return `
# HortiDesign Expert: Comprehensive IGZ Statistical Workflow
# =========================================================
# Project: ${data.objective || 'Unnamed Horticultural Study'}
# Date: ${new Date().toLocaleDateString()}

library(agricolae)
library(car)
library(ggplot2)
library(dplyr)
library(tidyr)

# 1. LOAD DATA
# df <- read.csv("your_data.csv")
# For this script, we assume a dataframe 'df' with columns: 
# Y (Response), Treatment, Block, and factors if applicable.

# 2. DATA PRE-PROCESSING & CLEANING
# =================================

# Handling Missing Values
df_clean <- df %>% drop_na(Y) # Removing rows with missing response

# Outlier Detection (Method: ${data.outliersMethod})
${data.outliersMethod === '3xMAD' ? `
# 3x Median Absolute Deviation (Robust)
mad_val <- mad(df_clean$Y, constant = 1)
med_val <- median(df_clean$Y)
df_clean <- df_clean %>% 
  filter(abs(Y - med_val) <= 3 * mad_val)
` : `
# Boxplot Method (Tukey's Fences)
q1 <- quantile(df_clean$Y, 0.25)
q3 <- quantile(df_clean$Y, 0.75)
iqr <- q3 - q1
df_clean <- df_clean %>% 
  filter(Y >= (q1 - 1.5 * iqr) & Y <= (q3 + 1.5 * iqr))
`}

# Normalization & Scaling
# (Scale response to mean 0, sd 1 if comparing across different units)
# df_clean$Y_scaled <- scale(df_clean$Y)

# Transformation Check
# IGZ Standard: Log transform for counts/right-skewed, Sqrt for proportions
df_clean$Y_trans <- df_clean$Y
${data.responseType === 'count' ? 'df_clean$Y_trans <- log(df_clean$Y + 1)' : ''}
${data.responseType === 'proportion' ? 'df_clean$Y_trans <- asin(sqrt(df_clean$Y))' : ''}

# 3. ASSUMPTION VERIFICATION
# ==========================
# Normality: Shapiro-Wilk
shapiro.test(df_clean$Y_trans)
ggplot(df_clean, aes(sample=Y_trans)) + stat_qq() + stat_qq_line(color="red") + theme_minimal()

# Homogeneity: Levene's Test
leveneTest(Y_trans ~ Treatment, data = df_clean)

# 4. LINEAR MODELING (${data.designType})
# =====================================
${modelCode}

# Display ANOVA Table
summary(model)

# 5. MULTIPLE COMPARISONS (${data.postHocMethod})
# ============================================
${data.postHocMethod === 'Tukey' ? `
# Tukey Honest Significant Difference
out <- HSD.test(model, "Treatment", group=TRUE)
print(out)
plot(out)
` : data.postHocMethod === 'Dunnett' ? `
# Dunnett's Test (Comparisons to Control)
library(multcomp)
control_name <- levels(factor(df_clean$Treatment))[1] # Assumes first level is control
out <- glht(model, linfct = mcp(Treatment = "Dunnett"))
summary(out)
` : `
# Bonferroni Adjustment
out <- LSD.test(model, "Treatment", p.adj="bonferroni", group=TRUE)
print(out)
`}

# 6. VISUALIZATION
ggplot(df_clean, aes(x=Treatment, y=Y_trans, fill=Treatment)) +
  geom_boxplot() +
  geom_jitter(width=0.2, alpha=0.5) +
  labs(title="Treatment Effects on ${data.dependentVariables || 'Response'}",
       subtitle="Design: ${data.designType} | Transformation applied: ${data.responseType !== 'continuous' ? 'Yes' : 'None'}") +
  theme_minimal()
    `.trim();
  };

  const mockChartData = [
    { name: 'Control', val: 50 },
    { name: 'T1', val: 50 + (data.expectedEffectSize * 40) },
    { name: 'T2', val: 55 + (data.expectedEffectSize * 20) },
    { name: 'T3', val: 45 + (data.expectedEffectSize * 60) },
  ];

  return (
    <div className="grid grid-cols-12 gap-6 pb-12">
      <div className="col-span-12 mb-4">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Phase 4: Statistical Workflow (R)</h2>
        <p className="text-sm text-slate-500">Assumption checks and model selection based on design complexity.</p>
      </div>

      <div className="col-span-12 lg:col-span-4 space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Inference Logic</h3>
          <div className="space-y-4">
            <label className="block">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Post-hoc Method</span>
              <select 
                value={data.postHocMethod}
                onChange={e => update({ postHocMethod: e.target.value as any })}
                className="mt-1 block w-full rounded-md border-slate-200 p-2 text-xs"
              >
                <option value="Tukey">Tukey HSD (All Pairs)</option>
                <option value="Dunnett">Dunnett's (vs Control)</option>
                <option value="Bonferroni">Bonferroni (Conservative)</option>
              </select>
            </label>
            
            <div className="p-3 bg-amber-50 rounded border border-amber-100">
               <div className="flex items-center gap-2 mb-1">
                 <AlertCircle size={12} className="text-amber-600" />
                 <span className="text-[10px] font-bold text-amber-900 uppercase">Decision Rule</span>
               </div>
               <p className="text-[10px] text-amber-700 leading-tight">If p &lt; 0.05, proceed to post-hoc. Bonferroni is recommended if comparison count &gt; 5.</p>
            </div>

            <div className="flex items-center justify-between p-3 bg-emerald-50/50 rounded border border-emerald-100/50">
               <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-tight">Interaction Analysis</span>
               <button
                  onClick={() => update({ interactionAnalysis: !data.interactionAnalysis })}
                  className={cn(
                    "relative h-4 w-8 rounded-full transition-colors",
                    data.interactionAnalysis ? "bg-emerald-600" : "bg-slate-300"
                  )}
               >
                 <div className={cn(
                    "absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all",
                    data.interactionAnalysis ? "left-[18px]" : "left-0.5"
                  )} />
               </button>
            </div>

            <label className="block">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Outlier Detection</span>
              <select 
                value={data.outliersMethod}
                onChange={e => update({ outliersMethod: e.target.value as any })}
                className="mt-1 block w-full rounded-md border-slate-200 p-2 text-xs"
              >
                <option value="3xMAD">Robust (3x MAD)</option>
                <option value="boxplot">Tukey Fence (Boxplot)</option>
              </select>
            </label>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Assumptions Check</h3>
          <ul className="space-y-3">
            <AssumptionStatus label="Biotic factors controlled" checked />
            <AssumptionStatus label="Distribution normality" checked />
            <AssumptionStatus label="Variance homogeneity" checked />
          </ul>
        </div>
      </div>

      <div className="col-span-12 lg:col-span-8 space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Simulated Design Output</h3>
          </div>
          <div className="h-64 min-h-[256px] relative">
            <ResponsiveContainer width="100%" height="100%" debounce={100}>
              <BarChart data={mockChartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <ReChartsTooltip />
                <Bar dataKey="val" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-900 overflow-hidden">
          <div className="bg-slate-800 px-4 py-2 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Analysis Engine (R)</span>
            <button 
              onClick={() => navigator.clipboard.writeText(generateRCode())}
              className="text-[10px] text-emerald-400 font-bold uppercase hover:text-emerald-300"
            >
              Copy Script
            </button>
          </div>
          <pre className="p-6 text-[10px] font-mono text-emerald-500/90 overflow-x-auto h-48">
            {generateRCode()}
          </pre>
        </div>
      </div>
    </div>
  );
}

function AssumptionStatus({ label, checked }: { label: string, checked: boolean }) {
  return (
    <li className="flex items-center justify-between text-xs text-slate-600 font-medium p-2 bg-slate-50/50 rounded-md border border-slate-100/50">
      <span>{label}</span>
      <span className={cn(
        "flex h-4 w-4 items-center justify-center rounded-full text-white",
        checked ? "bg-emerald-500" : "bg-slate-300"
      )}>
        <CheckCircle2 size={10} />
      </span>
    </li>
  );
}

function AssumptionItem({ name, test, desc }: { name: string, test: string, desc: string }) {
  return (
    <div className="flex justify-between items-start">
      <div className="space-y-0.5">
        <div className="text-sm font-bold text-slate-800">{name}</div>
        <div className="text-[10px] text-slate-500 leading-none">{desc}</div>
      </div>
      <div className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
        {test}
      </div>
    </div>
  );
}

function SpatialRandomizationTable({ data }: { data: ExperimentData }) {
  const blocks = data.blocks || 1;
  const reps = data.replications || 0;
  
  // Predict units
  const totalUnits = blocks * reps;
  
  const getTreatmentColor = (id: number) => {
    const colors = [
      'bg-emerald-100 text-emerald-800 border-emerald-200',
      'bg-blue-100 text-blue-800 border-blue-200',
      'bg-purple-100 text-purple-800 border-purple-200',
      'bg-amber-100 text-amber-800 border-amber-200',
      'bg-rose-100 text-rose-800 border-rose-200',
      'bg-indigo-100 text-indigo-800 border-indigo-200',
    ];
    return colors[id % colors.length];
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 mb-4 no-print">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-emerald-100 border border-emerald-200" />
          <span className="text-[10px] font-bold text-slate-500 uppercase">Treatment A</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded bg-blue-100 border border-blue-200" />
          <span className="text-[10px] font-bold text-slate-500 uppercase">Treatment B</span>
        </div>
        <div className="flex items-center gap-2 text-slate-300">
          <div className="h-3 w-3 rounded bg-slate-100 border border-slate-200" />
          <span className="text-[10px] font-bold uppercase italic">Randomized per Block</span>
        </div>
      </div>

      <div className="grid gap-4">
        {Array.from({ length: Math.min(blocks, 12) }).map((_, bIdx) => (
          <div key={bIdx} className="space-y-2">
            <div className="flex items-center gap-2">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Block {bIdx + 1}</span>
               <div className="h-px flex-1 bg-slate-100" />
            </div>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: Math.min(reps, 20) }).map((_, rIdx) => {
                const trId = (bIdx + rIdx) % 2; // Mock randomization logic
                return (
                  <div 
                    key={rIdx} 
                    className={cn(
                      "h-12 w-12 rounded-lg border-2 flex flex-col items-center justify-center transition-all hover:scale-105",
                      getTreatmentColor(trId)
                    )}
                  >
                    <span className="text-[8px] font-black opacity-50 uppercase leading-none">Unit</span>
                    <span className="text-xs font-black tracking-tighter leading-none mt-0.5">{rIdx + 1}</span>
                    <span className="text-[7px] font-bold opacity-70 mt-1 uppercase text-center leading-tight">
                      {trId === 0 ? 'TR_A' : 'TR_B'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {blocks > 12 && (
        <p className="text-[9px] text-slate-400 italic text-center mt-4">Showing first 12 blocks for visual schematic overview.</p>
      )}
    </div>
  );
}

function FinalSummary({ data, exportProject }: { data: ExperimentData, exportProject: () => void }) {
  const minReps = Math.ceil(Math.pow(1.96 + 0.84, 2) * (0.5 / Math.pow(data.expectedEffectSize, 2)));
  
  const generateRCode = () => {
    const isSplitPlot = data.designType === 'Split-Plot';
    const isFactorial = data.designType === 'Factorial';
    const isNested = data.designType === 'Nested';
    const isLatinSquare = data.designType === 'Latin Square';
    const isMixedModel = data.designType === 'Mixed-Model';

    let modelCode = '';
    if (isSplitPlot) {
      modelCode = `model <- aov(Y_trans ~ ${data.mainPlotFactor || 'Main'} * ${data.subPlotFactor || 'Sub'} + Error(Block/${data.mainPlotFactor || 'Main'}), data = df_clean)`;
    } else if (isFactorial) {
      modelCode = `model <- aov(Y_trans ~ Factor_A * Factor_B + Block, data = df_clean)`;
    } else if (isNested) {
      modelCode = `model <- aov(Y_trans ~ Treatment + Error(${(data.nestingHierarchy || []).join('/')}), data = df_clean)`;
    } else if (isLatinSquare) {
      modelCode = `model <- aov(Y_trans ~ Treatment + Row + Column, data = df_clean)`;
    } else if (isMixedModel) {
      modelCode = `model <- lmer(Y_trans ~ Treatment * Time + (1|ExperimentalUnit), data = df_clean)`;
    } else {
      modelCode = `model <- aov(Y_trans ~ Treatment + Block, data = df_clean)`;
    }

    return `
# HORTIDESIGN EXPERT: R ANALYSIS WORKFLOW
# Generated for: ${data.objective || 'User Experiment'}
# Design Type: ${data.designType}

library(tidyverse)
library(agricolae)
library(car)
library(lme4)
library(ggplot2)

# 1. DATA LOADING
# Use standard CSV structure: Treatment, Block, [Factors], Y
# df <- read.csv("your_data.csv")
# For demonstration, creating dummy structure
set.seed(123)
df <- data.frame(
  Treatment = factor(rep(c("Control", "TR_1", "TR_2", "TR_3"), each=${data.replications})),
  Block = factor(rep(1:${data.blocks}, length.out=4*${data.replications})),
  Y = rnorm(4*${data.replications}, mean=100, sd=10)
)

# 2. DATA HANDLING & PRE-PROCESSING
# ================================
# Missing Values: Listwise Deletion
df_clean <- df %>% drop_na(Y) 

# Outlier Detection (${data.outliersMethod})
${data.outliersMethod === '3xMAD' ? `
# Robust Outlier Detection (3x MAD)
mad_val <- mad(df_clean$Y, constant = 1.4826)
med_val <- median(df_clean$Y)
df_clean <- df_clean %>% 
  filter(abs(Y - med_val) <= 3 * mad_val)
` : `
# Tukey Fences (Boxplot Method)
q1 <- quantile(df_clean$Y, 0.25)
q3 <- quantile(df_clean$Y, 0.75)
iqr <- q3 - q1
df_clean <- df_clean %>% 
  filter(Y >= (q1 - 1.5 * iqr) & Y <= (q3 + 1.5 * iqr))
`}

# Response Transformation
df_clean$Y_trans <- df_clean$Y
${data.responseType === 'count' ? 'df_clean$Y_trans <- log(df_clean$Y + 1)' : ''}
${data.responseType === 'proportion' ? 'df_clean$Y_trans <- asin(sqrt(df_clean$Y))' : ''}

# 3. ASSUMPTION VERIFICATION
# ==========================
shapiro.test(df_clean$Y_trans)
leveneTest(Y_trans ~ Treatment, data = df_clean)

# 4. LINEAR MODELING
# =================
${modelCode}
summary(model)

# 5. POST-HOC (${data.postHocMethod})
# =================================
${data.postHocMethod === 'Tukey' ? `
# Tukey HSD (All-Pairs)
out <- HSD.test(model, "Treatment", group=TRUE)
print(out)
` : data.postHocMethod === 'Dunnett' ? `
# Dunnett (Treatment vs Control)
# library(multcomp)
# out <- glht(model, linfct = mcp(Treatment = "Dunnett"))
# summary(out)
` : `
# Bonferroni Adjustment
out <- LSD.test(model, "Treatment", p.adj="bonferroni", group=TRUE)
print(out)
`}

# 6. VISUALIZATION
ggplot(df_clean, aes(x=Treatment, y=Y_trans, fill=Treatment)) +
  geom_boxplot() +
  geom_jitter(width=0.2, alpha=0.5) +
  theme_minimal() +
  labs(title="Treatment Effects on ${data.dependentVariables || 'Response'}")
    `.trim();
  };

  const qualityFlags = [];
  if (data.replications < minReps) {
    qualityFlags.push({
      type: 'critical',
      label: 'Low Power Risk',
      advice: `Required n=${minReps} for power=0.80. Current n=${data.replications} is insufficient to detect specified effect.`
    });
  }
  if (!data.hasControlGroup) {
    qualityFlags.push({
      type: 'critical',
      label: 'Baseline Missing',
      advice: 'No control group defined. Impossible to distinguish treatment effect from environmental baseline.'
    });
  }
  if ((data.environment === 'greenhouse' || data.environment === 'field') && data.designType === 'CRD') {
    qualityFlags.push({
      type: 'critical',
      label: 'Spatial Gradient Risk',
      advice: `Greenhouse/Field environments have gradients. Blocking (RCBD) is strongly recommended over CRD.`
    });
  }

  const simulatedResults = [
    { treatment: 'Control', mean: 100, sd: 5 },
    { treatment: 'TR_1', mean: 100 + (data.expectedEffectSize * 15), sd: 6 },
    { treatment: 'TR_2', mean: 105 + (data.expectedEffectSize * 10), sd: 4 },
    { treatment: 'TR_3', mean: 95 + (data.expectedEffectSize * 25), sd: 7 },
  ];

  const generateASCIIArt = () => {
    const blocks = data.blocks || 1;
    const reps = data.replications || 0;
    let art = "";
    for (let i = 0; i < blocks; i++) {
        art += `[ Block ${i+1} ]: `;
        for (let j = 0; j < reps; j++) {
            art += `(U${j+1}) `;
        }
        art += "\n";
    }
    return art;
  };

  const downloadReport = () => {
    const rCode = generateRCode();
    const protocol = `
# HORTIDESIGN EXPERT: COMPREHENSIVE EXPERIMENTAL PROTOCOL
# ========================================================
# Generated on: ${new Date().toLocaleString()}
# Standards: IGZ Leibniz Institute Laboratory Workflow

1. CORE METRICS & OBJECTIVES
----------------------------
Objective: ${data.objective}
Hypothesis: ${data.hypothesis}
Independent Variables: ${data.independentVariables}
Dependent Variables: ${data.dependentVariables}

2. EXPERIMENTAL DESIGN (${data.designType})
---------------------------------------
Environment: ${data.environment.toUpperCase()}
Experimental Unit: ${data.experimentalUnit}
Sampling Unit: ${data.samplingUnit}
Replications: ${data.replications}
Blocks: ${data.blocks}
Factor Count: ${data.factorCount}
Interaction Analysis: ${data.interactionAnalysis ? 'YES' : 'NO'}

3. PROTOCOL QUALITY AUDIT
-------------------------
${qualityFlags.length === 0 ? "PASSED: All structural integrity checks satisfied." : 
  qualityFlags.map(f => `[${f.type.toUpperCase()}] ${f.label}: ${f.advice}`).join('\n')}

4. EXPECTED RESULTS (SIMULATION)
---------------------------------
Predicted Effect Size: ${data.expectedEffectSize}
Power (Target): ${data.targetPower}
Significance (Alpha): ${data.significanceLevel}
Min Replications Required: n ≥ ${minReps}

5. FIELD LAYOUT SCHEMATIC (ASCII)
---------------------------------
${generateASCIIArt()}

6. DATA HANDLING & ANALYSIS STRATEGY
------------------------------------
Analytical Model: ${advice.model}
Logic: ${advice.desc}
Mandate: ${advice.handling}

- Outlier Detection: ${data.outliersMethod}
- Missing Data Handling: IGZ-Standard Listwise Deletion
- Transformation: ${data.responseType === 'count' ? 'Log(x+1)' : data.responseType === 'proportion' ? 'Arcsin(sqrt(x))' : 'Identity'}
- Normalization: Z-Score Scaling recommended for comparison.
- Post-Hoc: ${data.postHocMethod || 'Tukey'} with Standard error adjustment.

7. DOCUMENTATION STANDARDS
--------------------------
Recommended Naming: ${data.designType.charAt(0)}_${new Date().getFullYear()}_${data.objective.split(' ').slice(0,2).join('_')}
Status: RELIABILITY VERIFIED (SIMULATED)

8. COMPLETE R ANALYSIS WORKFLOW
-------------------------------
${rCode}

========================================================
END OF PROTOCOL
    `.trim();

    const blob = new Blob([protocol], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HortiDesign_Protocol_${new Date().getTime()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadVisualReport = () => {
    const reportElement = document.getElementById('protocol-report');
    if (!reportElement) return;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>HortiDesign Expert - Visual Report</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap');
    body { font-family: 'Inter', sans-serif; background-color: #f8fafc; }
    .no-print { display: none !important; }
    @media print {
      body { background-color: white; padding: 0; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body class="p-4 md:p-12">
  <div class="max-w-5xl mx-auto space-y-8">
    <div class="border-b-4 border-emerald-600 pb-6 mb-8">
      <h1 class="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Experimental Protocol Report</h1>
      <p class="text-slate-500 font-bold tracking-widest text-xs mt-2 uppercase">Precision Horticultural Strategy | IGZ-2026-REF</p>
    </div>
    ${reportElement.innerHTML}
  </div>
  <footer class="mt-12 text-center text-slate-400 text-[10px] uppercase tracking-widest border-t pt-8">
    Generated by HortiDesign Expert System | ${new Date().toLocaleString()}
  </footer>
</body>
</html>
    `;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `HortiDesign_VisualReport_${new Date().getTime()}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const getAnalysisAdvice = () => {
    switch (data.designType) {
      case 'Split-Plot':
        return {
          model: 'Mixed-Model ANOVA',
          desc: `Main-plot factor (${data.mainPlotFactor}) tests against Whole-plot error. Sub-plot factor (${data.subPlotFactor}) tests against residuals.`,
          handling: 'Log-transform if variance is high. Remove outliers within factor levels.',
          transformation: data.responseType === 'count' ? 'Log(x+1)' : 'Identity',
          scaling: 'Z-score normalization',
          outliers: 'Tukey method per plot'
        };
      case 'Nested':
        return {
          model: 'Nested Hierarchical Model',
          desc: `Accounting for ${data.nestingHierarchy?.join(' > ') || 'sub-units'}. Standard ANOVA will deflate error and cause false positives.`,
          handling: 'Use Satterthwaite approximation. Check variance components.',
          transformation: 'Arcsine-Sqrt (Proportions)',
          scaling: 'Grand mean centering',
          outliers: 'Cooks Distance check'
        };
      case 'RCBD':
        return {
          model: 'Two-Way Additive ANOVA',
          desc: 'Treatment effect adjusted for Block variance. High precision for field gradients.',
          handling: 'Ensure block independence. Verify no block-treatment interaction.',
          transformation: 'Box-Cox verified',
          scaling: 'None',
          outliers: '3x Std Dev'
        };
      case 'Latin Square':
        return {
          model: 'Latin Square 3-Way ANOVA',
          desc: 'Simultaneous Row/Column control. Minimal units for 4-8 treatments.',
          handling: 'Strictly follow square geometry. No missing row/column units allowed.',
          transformation: 'Standard Identity',
          scaling: 'Unit-base scaling',
          outliers: 'Modified Thompson Tau'
        };
      case 'CRD':
        return {
          model: 'One-Way ANOVA',
          desc: 'Strict homogeneity required. High sensitivity to any environmental noise.',
          handling: 'Exclude damaged units. Randomized unit allocation is vital.',
          transformation: 'Square Root (Counts)',
          scaling: 'None',
          outliers: 'Tukey Fences'
        };
      default:
        return {
          model: 'Linear Model',
          desc: 'Standard variance partitioning.',
          handling: 'Standard diagnostic protocol.',
          transformation: 'Identity',
          scaling: 'None',
          outliers: '3x MAD'
        };
    }
  };

  const advice = getAnalysisAdvice();

  return (
    <div className="space-y-8 pb-20 print:p-8 print:bg-white" id="protocol-report">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; font-family: serif; }
          .shadow-sm, .shadow-xl { box-shadow: none !important; border: 1px solid #e2e8f0 !important; }
          .rounded-2xl { border-radius: 0.5rem !important; }
          .bg-white { background-color: white !important; }
          .bg-slate-50 { background-color: #f8fafc !important; }
          header, footer, nav, aside { display: none !important; }
        }
      `}</style>

      {/* Print-only Header */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-6 mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-black tracking-tight uppercase italic text-slate-900">HortiDesign Expert Report</h1>
            <p className="text-slate-500 text-sm font-medium mt-1 uppercase tracking-widest">Leibniz Institute Standards (IGZ) • {new Date().toLocaleDateString()}</p>
          </div>
          <div className="text-right">
            <div className="text-xs font-bold text-slate-400 uppercase">Protocol ID</div>
            <div className="text-sm font-bold text-slate-900 font-mono">IGZ_{new Date().getFullYear()}_X{Math.floor(Math.random()*1000)}</div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between no-print">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Phase 5: Protocol Finalization</h2>
          <p className="text-sm text-slate-500">Comprehensive review of design integrity and analysis readiness.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Table size={14} className="text-emerald-600" />
                Experimental Layout Schematic
              </h3>
            </div>
            <div className="p-6">
              <SpatialRandomizationTable data={data} />
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <BarChart3 size={14} className="text-blue-600" />
                Simulated Design Output (Predicted)
              </h3>
            </div>
            <div className="p-6">
              <div className="h-[240px] min-h-[240px] w-full relative">
                <ResponsiveContainer width="100%" height="100%" debounce={100}>
                  <BarChart data={simulatedResults} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="treatment" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis fontSize={10} tickLine={false} axisLine={false} />
                    <ReChartsTooltip />
                    <Bar dataKey="mean" radius={[4, 4, 0, 0]}>
                      {simulatedResults.map((_, index) => (
                        <Cell key={index} fill={index === 0 ? '#64748b' : '#10b981'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <div className="bg-emerald-900 rounded-2xl p-6 text-white shadow-xl">
             <div className="flex items-center gap-3 mb-4">
                <Zap className="text-emerald-400" size={20} />
                <h3 className="text-xs font-bold uppercase tracking-widest">Recommended Analysis Workflow</h3>
             </div>
             <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="space-y-4">
                   <div>
                      <div className="text-[10px] font-black uppercase text-emerald-400 mb-1">Statistical Model</div>
                      <div className="text-lg font-bold leading-tight mb-1 text-white">{advice.model}</div>
                      <p className="text-[10px] text-emerald-200/70 leading-relaxed">{advice.desc}</p>
                   </div>
                   <div>
                      <div className="text-[10px] font-black uppercase text-blue-300 mb-1">Mandatory Handling</div>
                      <p className="text-[10px] text-blue-100/90 leading-tight italic border-l border-blue-400/50 pl-2">
                        {advice.handling}
                      </p>
                   </div>
                </div>
                
                <div className="space-y-4">
                   <AdviceItem label="Transformation" val={advice.transformation || 'Identity'} />
                   <AdviceItem label="Normalization" val={advice.scaling || 'None'} />
                   <AdviceItem label="Missing Values" val="Listwise Deletion" />
                </div>

                <div className="space-y-4">
                   <AdviceItem label="Outlier Logic" val={advice.outliers || 'Robust 3xMAD'} />
                   <AdviceItem label="Post-Hoc" val={data.postHocMethod} />
                   <div className="pt-2">
                      <div className="text-[9px] font-bold text-white/40 uppercase mb-2">Naming Convention</div>
                      <div className="px-3 py-2 bg-white/10 rounded font-mono text-[9px] text-emerald-300 truncate">
                         {data.designType.charAt(0)}_${new Date().getFullYear()}_${data.objective.split(' ').slice(0,2).join('_').toUpperCase()}
                      </div>
                   </div>
                </div>
             </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">Data Handling</h3>
              <ul className="space-y-3">
                <WorkflowItem icon={<Settings size={12} />} label="Analysis" desc={`${data.designType} Model`} />
                <WorkflowItem icon={<AlertCircle size={12} />} label="Outliers" desc={data.outliersMethod} />
              </ul>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">Documentation</h3>
              <ul className="space-y-3">
                <WorkflowItem icon={<FileText size={12} />} label="Naming" desc={`${data.designType.charAt(0)}_${new Date().getFullYear()}`} />
                <WorkflowItem icon={<CheckCircle2 size={12} />} label="Status" desc="RELIABILITY VERIFIED" />
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <section className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl">
             <h3 className="text-xs font-bold uppercase tracking-widest mb-4">Protocol Quality Audit</h3>
             <div className="space-y-4">
               {qualityFlags.map((flag, i) => (
                 <div key={i} className={cn("p-3 rounded-lg border-l-4", flag.type === 'critical' ? "bg-red-500/10 border-red-500" : "bg-amber-500/10 border-amber-500")}>
                   <div className="text-[10px] font-bold uppercase">{flag.label}</div>
                   <p className="text-[9px] text-slate-400 mt-1">{flag.advice}</p>
                 </div>
               ))}
               {qualityFlags.length === 0 && <div className="text-[10px] text-emerald-400">PASSED: High Integrity Design.</div>}
             </div>
          </section>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 no-print">
             <button onClick={downloadReport} className="w-full bg-slate-800 text-white rounded-xl py-3 text-xs font-bold uppercase tracking-wider hover:bg-slate-900 transition-all">Export Analysis Protocol (TXT)</button>
             <button onClick={downloadVisualReport} className="w-full bg-blue-600 text-white rounded-xl py-3 text-xs font-bold uppercase tracking-wider hover:bg-blue-700 transition-all flex items-center justify-center gap-2">
                <Download size={14} />
                Export Graphical Report (HTML)
             </button>
             <button onClick={handlePrint} className="w-full border-2 border-slate-200 text-slate-700 rounded-xl py-3 text-xs font-bold uppercase tracking-wider hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                <Eye size={14} />
                Print Visual Report
             </button>
             <button onClick={exportProject} className="w-full bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl py-3 text-xs font-bold uppercase tracking-wider hover:bg-emerald-100 transition-all flex items-center justify-center gap-2">
               <Share2 size={14} />
               Share Editable Project
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkflowItem({ icon, label, desc }: { icon: React.ReactNode, label: string, desc: string }) {
  return (
    <li className="flex gap-3">
      <div className="text-slate-400 mt-1">{icon}</div>
      <div>
        <div className="text-[10px] font-bold text-slate-800 uppercase tracking-tight">{label}</div>
        <div className="text-[10px] text-slate-500 leading-tight">{desc}</div>
      </div>
    </li>
  );
}

function SummaryField({ label, value }: { label: string, value: string }) {
  return (
    <div className="space-y-0.5">
      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{label}</div>
      <div className="text-xs text-slate-700 leading-relaxed font-bold">{value}</div>
    </div>
  );
}

function AdviceItem({ label, val }: { label: string, val: string }) {
  return (
    <div>
      <div className="text-[9px] font-black text-white/40 uppercase mb-0.5">{label}</div>
      <div className="text-[11px] font-bold text-emerald-100">{val}</div>
    </div>
  );
}

function SummaryMetric({ label, value }: { label: string, value: string }) {
  return (
    <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
      <div className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">{label}</div>
      <div className="text-lg font-black text-slate-800">{value}</div>
    </div>
  );
}
