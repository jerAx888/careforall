// Shown the moment a possible emergency is reported. It replaces the
// assessment: no AI result and no home-care advice is offered alongside it.

export default function EmergencyScreen({
  reasons,
  crisis,
  onBack,
}: {
  reasons: string[];
  crisis: boolean;
  onBack?: () => void;
}) {
  // The crisis wording is used only when self-harm is the sole concern.
  // With other emergency signs present, the general emergency steps come first.
  const mixed = crisis && reasons.length > 1;
  if (mixed) crisis = false;

  return (
    <section
      role="alert"
      aria-labelledby="emergency-title"
      className="fade-in rounded-2xl border-4 border-red-700 bg-red-50 p-5 text-red-950 sm:p-8"
    >
      <h1 id="emergency-title" tabIndex={-1} className="text-2xl font-bold text-red-900 sm:text-3xl">
        {crisis ? "You deserve help right now" : "This may be an emergency"}
      </h1>

      {crisis ? (
        <div className="mt-4 space-y-4 text-lg">
          <p>
            Thank you for telling us. What you are feeling matters, and you do not have to face it
            alone.
          </p>
          <ol className="list-decimal space-y-3 pl-6 font-medium">
            <li>
              If you might act on these thoughts, or you have already hurt yourself,{" "}
              <strong>call your local emergency number now</strong> or go to the nearest emergency
              department.
            </li>
            <li>
              Talk to someone now. Contact a crisis line in your country, or tell a person you trust
              how you are feeling.
            </li>
            <li>Try not to be alone. Stay with someone, or ask someone to come to you.</li>
          </ol>
          <p>
            You can look up a free crisis line for your country at{" "}
            <a className="font-bold underline" href="https://findahelpline.com" rel="noopener noreferrer">
              findahelpline.com
            </a>
            .
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-4 text-lg">
          <p className="font-semibold">Do not wait for an AI response or for this website.</p>
          <ol className="list-decimal space-y-3 pl-6 font-medium">
            <li>
              <strong>Call your local emergency number now</strong>, or go to the nearest emergency
              department.
            </li>
            <li>If you cannot call, ask someone near you to call or to take you.</li>
            <li>Do not drive yourself if you feel faint, confused, or have chest pain.</li>
          </ol>
          {mixed ? (
            <p>
              If you are having thoughts of harming yourself, you deserve support too. You can find
              a free crisis line for your country at{" "}
              <a className="font-bold underline" href="https://findahelpline.com" rel="noopener noreferrer">
                findahelpline.com
              </a>
              .
            </p>
          ) : null}
          <p>
            Emergency numbers are different in each country. If you do not know yours, ask someone
            nearby or go straight to the nearest hospital or clinic.
          </p>
        </div>
      )}

      {reasons.length > 0 ? (
        <div className="mt-6 rounded-xl bg-white p-4">
          <h2 className="text-lg font-bold text-red-900">Why you are seeing this</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            {reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="mt-6 text-base">
        CareForAll cannot contact emergency services for you and cannot tell you that it is safe to
        wait.
      </p>

      {onBack ? (
        <button type="button" onClick={onBack} className="btn mt-4 border-2 border-red-800 bg-white text-red-900 hover:bg-red-100">
          I selected this by mistake: go back and change my answers
        </button>
      ) : null}
    </section>
  );
}
