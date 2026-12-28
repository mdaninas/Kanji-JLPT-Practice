const paths = {
  torii: 'M2.5 5c6 1.6 13 1.6 19 0 M4 9.5h16 M7 6v14.5 M17 6v14.5 M12 6v3.5',
  fan: 'M12 20 2.5 10.5a13.5 13.5 0 0 1 19 0z M12 20 7.2 7.6 M12 20V6.5 M12 20l4.8-12.4 M7.8 15.8a6 6 0 0 1 8.4 0',
  brush: 'M20.5 3.5 11 13 M12.8 11.2l-2.6-.2c-2.6.4-3.3 2.4-3.7 4.6-.3 1.900-1.300 3.300-3 4.400 4.200.6 8.400-.5 9.300-4.300.3-1.500.2-2.700 0-4.500z',
  fuji: 'M2 20c3.800-3 6-7.500 7.800-12.500.900-1.300 3.500-1.300 4.400 0C16 12.500 18.200 17 22 20z M7.800 12.500l2.200-1.300 2 2 2-2 2.200 1.300',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M3 12h18 M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z',
  lantern: 'M12 1.500V4 M9 4h6 M9 20h6 M12 20v2.500 M9 4C3.500 7.500 3.500 16.500 9 20 M15 4c5.500 3.500 5.500 12.500 0 16 M5.500 9.500h13 M5.500 14.500h13',
  arrowDown: 'M12 4v15 M6 13l6 6 6-6',
  arrowRight: 'M4 12h15 M13 6l6 6-6 6',
  chevronDown: 'm6 9 6 6 6-6',
  chevronLeft: 'm15 6-6 6 6 6',
  chevronRight: 'm9 6 6 6-6 6',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z M14.5 14.5 20 20',
  sort: 'M4 6h16 M7 12h10 M10 18h4',
  shuffle: 'M3 6h3c3 0 5 3 7 7 1.4 2.7 2.8 5 5 5h3 M18 15l3 3-3 3 M3 18h3c2 0 3.2-1.2 4.3-3 M14 9c1.1-1.8 2.3-3 4-3h3 M18 3l3 3-3 3',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 7v5l3 2',
  plus: 'M12 5v14 M5 12h14',
  check: 'm5 12 4 4L19 6',
  speaker: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z M15.5 9a4.2 4.2 0 0 1 0 6 M18 6.5a7.8 7.8 0 0 1 0 11',
  close: 'm6 6 12 12 M18 6 6 18',
  pen: 'm4 20 4-.8L20 7l-3-3L5 16z M15 6l3 3',
  components: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h16v7H4z',
};

export function Icon({ name, size = 18 }) {
  return (
    <svg
      className="uiIcon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
