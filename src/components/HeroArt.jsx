export default function HeroArt() {
  return (
    <>
      <figure className="product-frame">
                <svg className="product-scene" viewBox="0 0 620 800" role="img" aria-labelledby="fresh-art-title fresh-art-desc">
                  <title id="fresh-art-title">A crate of fresh farm produce</title>
                  <desc id="fresh-art-desc">A crate filled with fresh greens, tomatoes and oranges, representing the fresh farm produce Tswaanda moves from farm to shelf.</desc>
                  <defs>
                    <clipPath id="fresh-arch">
                      <path d="M0 310A310 310 0 0 1 620 310V800H0Z"/>
                    </clipPath>
                    <linearGradient id="fresh-bg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#178843"/>
                      <stop offset="1" stopColor="#178843"/>
                    </linearGradient>
                    <radialGradient id="fresh-butter" cx=".46" cy=".34" r=".78">
                      <stop offset="0" stopColor="#FFFFFF"/>
                      <stop offset=".68" stopColor="#F7F5EF"/>
                      <stop offset="1" stopColor="#F7F5EF"/>
                    </radialGradient>
                    <radialGradient id="fresh-tomato" cx=".35" cy=".28" r=".85">
                      <stop offset="0" stopColor="#CF925C"/>
                      <stop offset=".55" stopColor="#B26D30"/>
                      <stop offset="1" stopColor="#7F4A20"/>
                    </radialGradient>
                    <radialGradient id="fresh-orange" cx=".38" cy=".28" r=".85">
                      <stop offset="0" stopColor="#D8A66F"/>
                      <stop offset=".55" stopColor="#B26D30"/>
                      <stop offset="1" stopColor="#7F4A20"/>
                    </radialGradient>
                    <radialGradient id="fresh-cabbage" cx=".42" cy=".36" r=".72">
                      <stop offset="0" stopColor="#63B887"/>
                      <stop offset=".55" stopColor="#178843"/>
                      <stop offset="1" stopColor="#0F6332"/>
                    </radialGradient>
                  </defs>

                  <g clipPath="url(#fresh-arch)">
                    <rect width="620" height="800" fill="url(#fresh-bg)"/>

                    <g fill="#FFFFFF" opacity=".3">
                      <circle cx="95" cy="168" r="1.6"/>
                      <circle cx="528" cy="144" r="1.4"/>
                      <circle cx="566" cy="444" r="1.6"/>
                      <circle cx="58" cy="394" r="1.4"/>
                      <circle cx="118" cy="588" r="1.4"/>
                    </g>

                    <circle cx="310" cy="366" r="247" fill="none" stroke="#FFFFFF" strokeOpacity=".28" strokeWidth="1.4" strokeDasharray="2 11"/>
                    <circle cx="310" cy="366" r="228" fill="url(#fresh-butter)"/>
                    <circle cx="310" cy="366" r="211" fill="none" stroke="#1B211D" strokeOpacity=".09"/>
                    <path d="M104 356C104 241 196 151 310 151S516 241 516 356" fill="none" stroke="#1B211D" strokeOpacity=".24" strokeWidth="1.7" strokeDasharray="2 11"/>
                    <circle cx="104" cy="356" r="4" fill="#b26d30" opacity=".75"/>
                    <circle cx="516" cy="356" r="4" fill="#b26d30" opacity=".75"/>

                    <g fill="#FFFFFF" fontFamily="Poppins, Arial, sans-serif" fontWeight="800" textAnchor="middle">
                      <text x="310" y="44" fontSize="10" letterSpacing="2.7">FARM FRESH</text>
                      <text x="310" y="62" fontSize="8" letterSpacing="2.1" opacity=".58">TSWAANDA · ZIMBABWE</text>
                    </g>

                    <g className="produce-in">
                      <ellipse cx="310" cy="696" rx="178" ry="16" fill="#000000" opacity=".28"/>
                      <rect x="134" y="443" width="352" height="66" rx="15" fill="#7F4A20"/>

                      <g transform="translate(248 506) rotate(-17) scale(1.02)">
                        <path d="M0 0C-44-45-53-120 0-188C53-120 44-45 0 0Z" fill="#2E8E54"/>
                        <path d="M0-8V-173M0-48C-16-66-27-89-33-116M0-72C17-91 29-114 34-142M0-107C-11-124-19-137-23-151M0-123C11-135 18-147 23-162" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity=".52"/>
                      </g>
                      <g transform="translate(309 509) rotate(2) scale(1.2)">
                        <path d="M0 0C-44-45-53-120 0-188C53-120 44-45 0 0Z" fill="#178843"/>
                        <path d="M0-8V-173M0-48C-16-66-27-89-33-116M0-72C17-91 29-114 34-142M0-107C-11-124-19-137-23-151M0-123C11-135 18-147 23-162" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity=".52"/>
                      </g>
                      <g transform="translate(368 505) rotate(18) scale(1.03)">
                        <path d="M0 0C-44-45-53-120 0-188C53-120 44-45 0 0Z" fill="#2E8E54"/>
                        <path d="M0-8V-173M0-48C-16-66-27-89-33-116M0-72C17-91 29-114 34-142M0-107C-11-124-19-137-23-151M0-123C11-135 18-147 23-162" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity=".52"/>
                      </g>

                      <g transform="translate(310 408)">
                        <ellipse rx="93" ry="88" fill="#178843"/>
                        <g fill="#3D9C64">
                          <ellipse cx="-54" cy="-22" rx="42" ry="65" transform="rotate(-30 -54 -22)"/>
                          <ellipse cx="56" cy="-20" rx="45" ry="68" transform="rotate(29 56 -20)"/>
                          <ellipse cx="-16" cy="-47" rx="44" ry="58" transform="rotate(-6 -16 -47)"/>
                          <ellipse cx="26" cy="-45" rx="42" ry="60" transform="rotate(10 26 -45)"/>
                        </g>
                        <ellipse cx="0" cy="-3" rx="63" ry="69" fill="url(#fresh-cabbage)"/>
                        <path d="M0 45C-10 16-28-9-46-28M0 45C7 10 22-17 44-35M0 44V-49" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity=".56"/>
                        <path d="M-30-10C-18-20-8-34-1-49M28-15C20-27 12-36 5-47" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity=".38"/>
                      </g>

                      <g transform="translate(179 441)">
                        <circle r="56" fill="url(#fresh-tomato)"/>
                        <ellipse cx="-19" cy="-25" rx="20" ry="11" fill="#FFFFFF" opacity=".32" transform="rotate(-25 -19 -25)"/>
                        <g transform="translate(1 -49)" fill="#178843">
                          <path d="M0 0C-8-14-22-19-34-15 8 12 21 19 34 15-9-8-16-12-34-15Z"/>
                          <path d="M0 0C8-14 22-19 34-15-8 12-21 19-34 15 9-8 16-12 34-15Z"/>
                          <path d="M0 0C-2-18 3-31 15-39 20-24 15-10 0 0Z"/>
                        </g>
                      </g>
                      <g transform="translate(231 425) scale(.87)">
                        <circle r="56" fill="url(#fresh-tomato)"/>
                        <ellipse cx="-19" cy="-25" rx="20" ry="11" fill="#FFFFFF" opacity=".32" transform="rotate(-25 -19 -25)"/>
                        <g transform="translate(1 -49)" fill="#178843">
                          <path d="M0 0C-8-14-22-19-34-15 8 12 21 19 34 15-9-8-16-12-34-15Z"/>
                          <path d="M0 0C8-14 22-19 34-15-8 12-21 19-34 15 9-8 16-12 34-15Z"/>
                          <path d="M0 0C-2-18 3-31 15-39 20-24 15-10 0 0Z"/>
                        </g>
                      </g>

                      <g transform="translate(433 436)">
                        <circle r="58" fill="url(#fresh-orange)"/>
                        <g fill="none" stroke="#7F4A20" strokeWidth="1.6" opacity=".38">
                          <circle cx="-24" cy="-24" r="2"/>
                          <circle cx="17" cy="-32" r="1.6"/>
                          <circle cx="29" cy="2" r="2"/>
                          <circle cx="-7" cy="11" r="1.6"/>
                          <circle cx="1" cy="33" r="1.8"/>
                          <circle cx="-35" cy="4" r="1.6"/>
                          <circle cx="30" cy="-14" r="1.2"/>
                          <circle cx="-12" cy="-5" r="1.4"/>
                        </g>
                        <path d="M-3-54C-3-75 13-92 36-95 35-73 22-56-3-54Z" fill="#178843"/>
                        <path d="M-3-54C-21-63-37-60-48-50-33-39-17-42-3-54Z" fill="#3D9C64"/>
                        <path d="M-3-54 1-70" fill="none" stroke="#0F6332" strokeWidth="3" strokeLinecap="round"/>
                      </g>
                      <g transform="translate(386 457) scale(.73)">
                        <circle r="56" fill="url(#fresh-orange)"/>
                        <path d="M-3-54C-3-75 13-92 36-95 35-73 22-56-3-54Z" fill="#178843"/>
                        <path d="M-3-54C-21-63-37-60-48-50-33-39-17-42-3-54Z" fill="#3D9C64"/>
                      </g>

                      <rect x="126" y="482" width="368" height="212" rx="12" fill="#F7F5EF" stroke="#B26D30" strokeWidth="2"/>
                      <path d="M126 524H494M126 654H494" fill="none" stroke="#B26D30" strokeWidth="2" opacity=".46"/>
                      <path d="M150 484V692M470 484V692" fill="none" stroke="#B26D30" strokeWidth="7" opacity=".55"/>
                      <rect x="163" y="530" width="42" height="14" rx="7" fill="#B26D30"/>
                      <rect x="415" y="530" width="42" height="14" rx="7" fill="#B26D30"/>

                      <rect x="203" y="550" width="214" height="105" rx="17" fill="#178843" stroke="#1B211D" strokeWidth="2.2"/>
                      <g fill="#FFFFFF" textAnchor="middle" fontFamily="Poppins, Arial, sans-serif">
                        <text x="310" y="579" fontSize="10.5" fontWeight="700" letterSpacing="2.7">TSWAANDA</text>
                        <text x="310" y="617" fontFamily="Poppins, Arial, sans-serif" fontSize="29" fontWeight="600" letterSpacing="-1">Fresh produce</text>
                        <text x="310" y="638" fontSize="7.5" fontWeight="600" letterSpacing="2.1" opacity=".85">FROM THE FARM</text>
                      </g>

                      <rect x="116" y="466" width="388" height="44" rx="12" fill="#B26D30" stroke="#1B211D" strokeWidth="1.5"/>
                      <path d="M130 477H490" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity=".7"/>
                      <path d="M126 510H494" fill="none" stroke="#1B211D" strokeWidth="2" opacity=".25"/>
                    </g>

                    <text x="310" y="762" fill="#FFFFFF" fillOpacity=".72" fontFamily="Poppins, Arial, sans-serif" fontSize="8.5" fontWeight="800" letterSpacing="2" textAnchor="middle">FROM THE FARM · TO YOUR SHELF</text>
                  </g>
                </svg>
              </figure>

              <div className="seal" aria-hidden="true">
                <svg viewBox="0 0 160 160">
                  <defs>
                    <path id="seal-top" d="M21 80A59 59 0 0 1 139 80"/>
                    <path id="seal-bottom" d="M21 80A59 59 0 0 0 139 80"/>
                  </defs>
                  <circle cx="80" cy="80" r="78" fill="#b26d30"/>
                  <circle cx="80" cy="80" r="70" fill="#ffffff"/>
                  <circle cx="80" cy="80" r="66" fill="none" stroke="#178843" strokeOpacity=".18"/>
                  <g fill="#1b211d" fontFamily="Poppins, Arial, sans-serif" fontSize="9.2" fontWeight="600" letterSpacing="1.2">
                    <text textAnchor="middle"><textPath href="#seal-top" startOffset="50%">FARM FRESH</textPath></text>
                    <text textAnchor="middle"><textPath href="#seal-bottom" startOffset="50%">TSWAANDA ROUTE</textPath></text>
                  </g>
                  <circle cx="80" cy="80" r="33" fill="#178843"/>
                  <path d="M80 99V70" fill="none" stroke="#ffffff" strokeWidth="3.1" strokeLinecap="round"/>
                  <path d="M80 85C65 85 58 75 59 63C73 61 80 69 80 85Z" fill="#ffffff"/>
                  <path d="M80 92C95 92 102 81 101 69C87 67 80 75 80 92Z" fill="#f7f5ef"/>
                </svg>
              </div>
    </>
  );
}
