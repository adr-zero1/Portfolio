const Section = ({ id, title, lead, children }) => (
  <section id={id} aria-labelledby={`${id}-title`}>
    <div className="container">
      <div className="section-head reveal">
        <h2 id={`${id}-title`}>{title}</h2>
        {lead && <p>{lead}</p>}
      </div>
      {children}
    </div>
  </section>
);

export default Section;
