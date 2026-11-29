type Props = { kicker: string; title: string; lead?: string; dark?: boolean; accent?: string; index?: string };

/** "+" eyebrow, section title (optional teal accent word) and intro — the guide's section-title component. */
export default function SectionHead({ kicker, title, lead, dark, accent }: Props) {
  return (
    <div className="section-head">
      <p className="kicker">{kicker}</p>
      <h2 className={`h2 mt-4 ${dark ? "!text-white" : ""}`}>
        {title}
        {accent && <> <span className={dark ? "text-teal" : "text-teal-700"}>{accent}</span></>}
      </h2>
      {lead && <p className={`mt-4 text-lg leading-[30px] ${dark ? "text-white/75" : "text-slate"}`}>{lead}</p>}
    </div>
  );
}
