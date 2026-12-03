import {
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  SearchX,
} from 'lucide-react'

export function Loading({ message = 'Loading...' }) {
  return (
    <div
      className="flex min-h-48 flex-col items-center justify-center gap-3"
      role="status"
      aria-live="polite"
    >
      <LoaderCircle
        size={30}
        className="animate-spin text-[#4169E1]"
      />

      <p className="text-sm font-medium text-slate-600">
        {message}
      </p>
    </div>
  )
}

export function ErrorBox({
  message = 'Something went wrong. Please try again.',
  onRetry,
}) {
  return (
    <div
      className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center"
      role="alert"
    >
      <AlertCircle size={32} className="mb-3 text-red-500" />

      <h3 className="text-lg font-semibold text-[#101D35]">
        Unable to load this information
      </h3>

      <p className="mt-2 text-sm text-slate-600">
        {message}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#4169E1] px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <RefreshCw size={16} />
          Try again
        </button>
      )}
    </div>
  )
}

export function Empty({
  title = 'Nothing to show yet',
  message = 'There is no information available here.',
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-12 text-center">
      <div className="mb-4 rounded-full bg-slate-100 p-4">
        <SearchX size={30} className="text-slate-500" />
      </div>

      <h3 className="text-lg font-semibold text-[#101D35]">
        {title}
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        {message}
      </p>
    </div>
  )
}