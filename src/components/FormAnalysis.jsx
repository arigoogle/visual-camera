export default function FormAnalysis({ analysis }) {
  if (!analysis) {
    return (
      <div className="w-full p-4 bg-slate-800/50 rounded-lg border border-slate-700">
        <p className="text-gray-400 text-center text-sm">
          Play video to see analysis
        </p>
      </div>
    );
  }

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'good':
        return 'bg-green-500/20 border-green-500 text-green-300';
      case 'warning':
        return 'bg-yellow-500/20 border-yellow-500 text-yellow-300';
      case 'error':
        return 'bg-red-500/20 border-red-500 text-red-300';
      default:
        return 'bg-slate-700 border-slate-600 text-gray-300';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'good':
        return '✓';
      case 'warning':
        return '⚠';
      case 'error':
        return '✕';
      default:
        return 'ℹ';
    }
  };

  return (
    <div className="w-full space-y-3">
      {/* Exercise Type */}
      <div className="p-3 bg-blue-900/30 rounded-lg border border-blue-700">
        <h3 className="text-sm font-semibold text-blue-300 mb-1">
          Detected Exercise
        </h3>
        <p className="text-xl font-bold text-white">{analysis.exercise}</p>
      </div>

      {/* Metrics */}
      {analysis.metrics && Object.keys(analysis.metrics).length > 0 && (
        <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
          <h3 className="text-sm font-semibold text-gray-300 mb-2">Metrics</h3>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(analysis.metrics).map(([key, value]) => (
              <div key={key} className="p-2 bg-slate-900/50 rounded">
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </p>
                <p className="text-lg font-bold text-white">
                  {typeof value === 'number' ? `${value}°` : value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feedback */}
      <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
        <h3 className="text-sm font-semibold text-gray-300 mb-2">
          Form Feedback
        </h3>
        <div className="space-y-2">
          {analysis.issues && analysis.issues.length > 0 ? (
            analysis.issues.map((issue, index) => (
              <div
                key={index}
                className={`p-2 rounded-lg border ${getSeverityColor(
                  issue.severity
                )}`}
              >
                <div className="flex items-start gap-2">
                  <span className="text-lg font-bold">
                    {getSeverityIcon(issue.severity)}
                  </span>
                  <p className="flex-1 text-sm">{issue.message}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-400 text-center py-2 text-sm">
              No feedback available
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
