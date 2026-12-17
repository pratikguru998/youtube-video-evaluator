import React from 'react';
import {SECTIONS, CRITERION_BY_ID, SOURCES, BASIS} from '../../data/criteria.js';

// Built from the live scoring data, so this page cannot drift from the tool.
export default function WeightTable() {
  return (
    <table className="ie-doc-table">
      <thead><tr><th>Criterion</th><th>Weight in section</th><th>Basis</th></tr></thead>
      <tbody>
        {SECTIONS.flatMap((s) => [
          <tr key={s.id}><th colSpan={3}>{s.icon} {s.title}: {s.weight}% of the total</th></tr>,
          ...s.criteria.map((c) => {
            const b = CRITERION_BY_ID[c.id].basis;
            return <tr key={c.id}><td>{c.label}{c.critical ? ' ★' : ''}</td><td>{'●'.repeat(c.w)}</td><td>{c.source ? <a href={SOURCES[c.source].url}>{SOURCES[c.source].label}</a> : BASIS[b].label}</td></tr>;
          }),
        ])}
      </tbody>
    </table>
  );
}
