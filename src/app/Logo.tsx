/**
 * "EMIREO" afişi: Galileo'ya selam. Emirberg'in "WANTED" afişinin kardeşi — krem kâğıt, siyah mürekkep.
 * "Yıldız Habercisi", Galileo'nun Jüpiter'in uydularını anlattığı 1610 tarihli kitabının adıdır.
 */
export function Logo({ className = '', title }: { className?: string; title: string }) {
  const ink = '#15131a';
  return (
    <svg viewBox="0 0 260 388" className={className} role="img" aria-label={title}>
      <rect width="260" height="388" fill="#faf5ec" />
      <path
        d="M11 10 C80 7 180 12 249 9 C252 90 247 200 250 379 C170 375 90 381 10 377 C13 260 8 130 11 10 Z"
        fill="none" stroke={ink} strokeWidth="2.6" strokeLinejoin="round"
      />
      <text x="130" y="39" textAnchor="middle" fontFamily="'Baloo 2', sans-serif" fontWeight="700" fontSize="27" letterSpacing="1" fill={ink}>
        YILDIZ
      </text>
      <text x="130" y="64" textAnchor="middle" fontFamily="'Baloo 2', sans-serif" fontWeight="700" fontSize="27" letterSpacing="1" fill={ink}>
        HABERCİSİ
      </text>
      {/* gece göğü */}
      <path d="M24 78 C90 74 170 81 236 77 C239 130 234 220 237 292 C160 296 90 290 23 294 C26 220 21 140 24 78 Z" fill={ink} />
      {/* Jüpiter ve dört uydusu */}
      <g fill="#faf5ec">
        <circle cx="176" cy="120" r="19" />
        <path d="M158 114 q18 5 36 -1 M158 125 q18 5 36 -1" stroke={ink} strokeWidth="3" fill="none" />
        <circle cx="128" cy="134" r="3.4" />
        <circle cx="146" cy="129" r="3" />
        <circle cx="207" cy="111" r="3.6" />
        <circle cx="222" cy="107" r="3" />
      </g>
      <g stroke="#faf5ec" strokeWidth="2.2" strokeLinecap="round">
        <path d="M54 104 v12 M48 110 h12 M50 106 l8 8 M58 106 l-8 8" />
        <path d="M92 92 v8 M88 96 h8" />
        <path d="M214 160 v8 M210 164 h8" />
        <path d="M42 168 v8 M38 172 h8" />
      </g>
      <g fill="#faf5ec">
        <circle cx="76" cy="140" r="1.8" /><circle cx="108" cy="112" r="1.6" /><circle cx="224" cy="200" r="1.8" />
        <circle cx="60" cy="206" r="1.5" /><circle cx="200" cy="226" r="1.5" /><circle cx="38" cy="232" r="1.8" />
      </g>
      {/* tepe */}
      <path d="M23 294 C60 258 118 246 168 258 C200 266 224 280 237 292 C160 297 90 290 23 294 Z" fill="#faf5ec" stroke={ink} strokeWidth="2" />
      {/* teleskop */}
      <g transform="rotate(-38 118 214)">
        <rect x="104" y="204" width="76" height="19" rx="3" fill="#faf5ec" stroke={ink} strokeWidth="3" />
        <rect x="174" y="199" width="15" height="29" rx="3" fill="#faf5ec" stroke={ink} strokeWidth="3" />
        <rect x="84" y="208" width="22" height="11" rx="3" fill="#faf5ec" stroke={ink} strokeWidth="3" />
      </g>
      <path d="M128 206 L112 258 M128 206 L146 258 M128 206 L130 262" stroke="#faf5ec" strokeWidth="8" strokeLinecap="round" />
      <path d="M128 206 L112 258 M128 206 L146 258 M128 206 L130 262" stroke={ink} strokeWidth="3.6" strokeLinecap="round" />
      {/* gözlemci (arkadan): tüylü Galileo şapkası ve pelerin */}
      <path d="M60 268 C58 242 64 230 80 230 C95 230 100 244 99 264 C86 261 72 263 60 268 Z" fill="#faf5ec" stroke={ink} strokeWidth="3.4" strokeLinejoin="round" />
      <path d="M91 238 L107 226" stroke="#faf5ec" strokeWidth="9" strokeLinecap="round" />
      <path d="M89 240 L107 226" stroke={ink} strokeWidth="3" strokeLinecap="round" />
      <circle cx="82" cy="216" r="14.5" fill="#faf5ec" stroke={ink} strokeWidth="3.2" />
      <path d="M69 222 l4 9 M74 224 l3 8 M80 225 l1 8 M86 224 l0 8" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M62 212 C68 204 92 200 103 206 C100 213 72 217 62 212 Z" fill="#faf5ec" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <path d="M69 207 C67 192 88 188 96 203 Z" fill="#faf5ec" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <path d="M70 203 C56 196 50 184 53 176 C62 180 70 190 72 200" fill="#faf5ec" stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
      <text x="130" y="358" textAnchor="middle" fontFamily="'Baloo 2', sans-serif" fontWeight="700" fontSize="62" letterSpacing="3" fill={ink}>
        EMIREO
      </text>
    </svg>
  );
}
