import React from 'react';

export default function InfoCards() {
  const cards = [
    {
      icon: '🏦',
      title: 'Multi-bank support',
      desc: 'Handles Lloyds, HSBC, Monzo, Barclays, NatWest and more — any layout, any format.',
    },
    {
      icon: '📑',
      title: 'Large statement ready',
      desc: 'Processes annual statements with 150+ transactions across 14+ pages in chunks.',
    },
    {
      icon: '📊',
      title: 'Excel-ready output',
      desc: 'Same columns, same structure, every time. Ready to open, analyse, or share instantly.',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-10">
      {cards.map((card, idx) => (
        <div key={idx} className="bg-surface border border-border rounded-lg p-[18px]">
          <div className="text-xl mb-2.5">{card.icon}</div>
          <h4 className="font-syne font-bold text-[13px] mb-1.5">{card.title}</h4>
          <p className="text-xs text-muted leading-relaxed font-light">{card.desc}</p>
        </div>
      ))}
    </div>
  );
}
