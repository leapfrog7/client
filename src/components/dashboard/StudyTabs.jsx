import PropTypes from "prop-types";
import { focus } from "../homepage/ui";
import StudyTabList from "../navigation/StudyTabList";

export default function StudyTabs({ items, active, onChange, children }) {
  return (
    <section aria-label="LDCE study" className="min-w-0">
      <StudyTabList items={items} active={active} onChange={onChange} idPrefix="dashboard"
        label="Study areas" overflowLabel="study tabs" variant="dashboard" />
      {items.map(({ id }) => <div key={id} id={"dashboard-panel-" + id} role="tabpanel"
        aria-labelledby={"dashboard-tab-" + id} hidden={active !== id} tabIndex={active === id ? 0 : -1}
        className={"min-w-0 rounded-lg pt-4 sm:pt-6 " + focus}>
        {active === id && children}
      </div>)}
    </section>
  );
}

StudyTabs.propTypes = {
  items: PropTypes.array.isRequired, active: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};
