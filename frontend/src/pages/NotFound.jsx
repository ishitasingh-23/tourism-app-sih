import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-5 py-24 text-center">
      <div className="flex justify-center mb-6">
        <div className="milestone !w-20 !h-20 !text-2xl">?</div>
      </div>
      <h1 className="font-display text-3xl mb-2">This milestone isn't on the map</h1>
      <p className="text-ink/60 mb-8">
        The route you're looking for doesn't exist — maybe it was renamed, or
        the link took a wrong turn.
      </p>
      <Link
        to="/"
        className="bg-ochre text-ink font-semibold px-5 py-3 rounded-sm hover:bg-ochre-light transition-colors inline-block"
      >
        ← Back to Discover
      </Link>
    </div>
  );
}
