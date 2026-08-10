import { Inbox, LoaderCircle } from "lucide-react";

export function LoadingState({ text = "Loading tickets..." }) {
  return (
    <div className="page-card grid min-h-52 place-items-center p-8 text-center">
      <div>
        <LoaderCircle className="mx-auto mb-3 animate-spin text-primary" size={32} />
        <p className="text-base-content/60">{text}</p>
      </div>
    </div>
  );
}

export function EmptyState({ title = "No tickets found", text = "There is nothing to show yet." }) {
  return (
    <div className="page-card grid min-h-52 place-items-center p-8 text-center">
      <div>
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-base-200 text-base-content/50">
          <Inbox size={26} />
        </div>
        <h3 className="font-bold">{title}</h3>
        <p className="mt-1 text-sm text-base-content/60">{text}</p>
      </div>
    </div>
  );
}

export function ErrorAlert({ message, onClose }) {
  if (!message) return null;

  return (
    <div role="alert" className="alert alert-error mb-5 shadow-sm">
      <span>{message}</span>
      {onClose && (
        <button className="btn btn-ghost btn-sm" onClick={onClose}>
          Close
        </button>
      )}
    </div>
  );
}
