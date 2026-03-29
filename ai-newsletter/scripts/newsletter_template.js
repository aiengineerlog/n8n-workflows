// ============================================================
// N8N CODE NODE — AI Newsletter HTML Builder (Light Theme)
// Input:  JSON from Agent 1 (research agent output)
// Output: { subject, message } ready for Gmail / SMTP node
// ============================================================

// ── 1. PARSE AGENT OUTPUT ────────────────────────────────────
const raw = $input.first().json;

// Handle all three ways N8n agents can return data:
// stringified JSON in output key, nested object, or raw JSON
let data;
if (typeof raw.output === 'string') {
  data = JSON.parse(raw.output);
} else if (typeof raw.output === 'object' && raw.output !== null) {
  data = raw.output;
} else if (typeof raw === 'string') {
  data = JSON.parse(raw);
} else {
  data = raw;
}

const {
  subject        = 'This Week in AI Engineering',
  generated_at   = new Date().toISOString(),
  stats          = { total_insights: 0, days_covered: 7, categories_count: 0 },
  build_box_idea = '',
  sections       = []
} = data;

// ── 2. FORMAT DATES ──────────────────────────────────────────
const formattedDate = new Date(generated_at).toLocaleDateString('en-US', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});

const weekBadge = new Date(generated_at).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric'
}).toUpperCase();

// ── 3. HELPER: ESCAPE HTML ───────────────────────────────────
function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── 4. HELPER: HEX → RGBA ───────────────────────────────────
// Used for category pill backgrounds and borders on light bg
function hexToRgba(hex, opacity) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${opacity})`;
}

// ── 5. HELPER: RENDER A SINGLE CARD ─────────────────────────
function renderCard(card) {
  const color = card.category_color || '#7b6ef6';

  // Darken category color slightly for text on light bg (use full color, bg is tinted)
  const pillBg     = hexToRgba(color, 0.10);
  const pillBorder = hexToRgba(color, 0.25);

  const tags = (card.tags || []).map(t =>
    `<span style="font-family:'DM Mono',monospace;font-size:9px;color:#6b6b8a;` +
    `background:#f0eff8;border:1px solid #e2e0f0;padding:2px 7px;border-radius:3px;` +
    `letter-spacing:0.05em;margin-right:4px;display:inline-block;">${esc(t)}</span>`
  ).join('');

  return `
  <!-- CARD -->
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:12px;">
    <tr><td style="padding:0 24px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"
             style="background:#ffffff;border:1px solid #e8e6e1;border-radius:12px;
                    overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,0.06);">

        <!-- Card Body -->
        <tr><td style="padding:20px 24px 18px;">

          <!-- Meta row -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:12px;">
            <tr>
              <td>
                <span style="font-family:'DM Mono',monospace;font-size:9px;font-weight:500;
                             letter-spacing:0.1em;text-transform:uppercase;padding:3px 8px;
                             border-radius:4px;white-space:nowrap;
                             background:${pillBg};color:${color};border:1px solid ${pillBorder};">
                  ${esc(card.category)}
                </span>
                &nbsp;
                <span style="font-family:'DM Mono',monospace;font-size:10px;color:#9898b0;">
                  ${esc(card.source)}
                </span>
              </td>
              <td align="right">
                <span style="font-family:'DM Mono',monospace;font-size:10px;color:#9898b0;
                             background:#f5f4f9;border:1px solid #e2e0f0;
                             padding:2px 7px;border-radius:4px;">
                  ★ ${esc(String(card.relevance_score))}
                </span>
              </td>
            </tr>
          </table>

          <!-- Title -->
          <div style="font-family:'Syne',sans-serif;font-size:16px;font-weight:700;
                      color:#1a1a2e;line-height:1.35;letter-spacing:-0.01em;margin-bottom:10px;">
            ${esc(card.title)}
          </div>

          <!-- Summary -->
          <div style="font-size:13.5px;color:#4a4a6a;line-height:1.7;
                      font-weight:400;margin-bottom:12px;font-family:'DM Sans',sans-serif;">
            ${esc(card.summary)}
          </div>

          <!-- 30-sec briefing block -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:12px;">
            <tr>
              <td style="background:#f0eefc;border-left:3px solid #7b6ef6;
                         border-radius:0 6px 6px 0;padding:10px 14px;">
                <div style="font-family:'DM Mono',monospace;font-size:9px;font-weight:500;
                            letter-spacing:0.12em;text-transform:uppercase;color:#7b6ef6;
                            margin-bottom:5px;">▶ 30-SEC BRIEFING</div>
                <div style="font-size:12.5px;color:#5a5a7a;line-height:1.65;
                            font-style:italic;font-weight:400;font-family:'DM Sans',sans-serif;">
                  ${esc(card.thirty_second_briefing)}
                </div>
              </td>
            </tr>
          </table>

          <!-- Why it matters -->
          <div style="font-size:12px;color:#008a6e;line-height:1.6;font-weight:500;
                      padding-top:10px;border-top:1px solid #eeecf5;
                      font-family:'DM Sans',sans-serif;">
            ⚡ ${esc(card.why_it_matters_for_engineers)}
          </div>

        </td></tr>

        <!-- Card Footer -->
        <tr>
          <td style="padding:10px 24px;border-top:1px solid #eeecf5;background:#faf9fd;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td>${tags}</td>
                <td align="right">
                  <a href="${esc(card.url)}"
                     style="font-family:'DM Mono',monospace;font-size:10px;color:#7b6ef6;
                            text-decoration:none;letter-spacing:0.06em;white-space:nowrap;
                            padding:4px 10px;border:1px solid rgba(123,110,246,0.35);
                            border-radius:4px;background:#ffffff;">
                    Read more →
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>`;
}

// ── 6. HELPER: RENDER A SECTION ──────────────────────────────
function renderSection(section) {
  const cards = (section.cards || []).map(renderCard).join('');
  return `
  <!-- SECTION LABEL -->
  <table width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td style="padding:28px 40px 14px;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td style="width:1px;white-space:nowrap;
                       font-family:'DM Mono',monospace;font-size:10px;font-weight:600;
                       letter-spacing:0.14em;text-transform:uppercase;color:#9898b0;
                       padding-right:12px;">
              ${esc(section.label)}
            </td>
            <td style="border-top:1px solid #e8e6e1;">&nbsp;</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
  ${cards}`;
}

// ── 7. HELPER: RENDER DIVIDER ────────────────────────────────
function renderDivider() {
  return `
  <table width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr><td style="padding:8px 40px;">
      <div style="height:1px;background:#eeecf5;"></div>
    </td></tr>
  </table>`;
}

// ── 8. BUILD ALL SECTIONS ────────────────────────────────────
const sectionsHTML = sections
  .filter(s => s.cards && s.cards.length > 0)
  .map((section, i, arr) => {
    const sectionHTML = renderSection(section);
    return i < arr.length - 1 ? sectionHTML + renderDivider() : sectionHTML;
  })
  .join('');

// ── 9. BUILD BOX ─────────────────────────────────────────────
const buildBoxHTML = build_box_idea ? `
  <!-- BUILD BOX -->
  <table width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr><td style="padding:12px 24px 4px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0"
             style="background:linear-gradient(135deg,rgba(123,110,246,0.07) 0%,rgba(0,168,132,0.05) 100%);
                    border:1px solid rgba(123,110,246,0.2);border-radius:12px;">
        <tr><td style="padding:20px 24px;">
          <div style="font-family:'DM Mono',monospace;font-size:10px;letter-spacing:0.12em;
                      text-transform:uppercase;color:#7b6ef6;margin-bottom:8px;font-weight:600;">
            💡 WHAT YOU CAN BUILD THIS WEEK
          </div>
          <div style="font-size:13px;color:#4a4a6a;line-height:1.7;
                      font-weight:400;font-family:'DM Sans',sans-serif;">
            ${esc(build_box_idea)}
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>` : '';

// ── 10. ASSEMBLE FULL HTML ───────────────────────────────────
const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>${esc(subject)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@300;400;500;600&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&display=swap" rel="stylesheet">
  <style>
    body { margin:0; padding:0; background:#f0eff8; -webkit-font-smoothing:antialiased; }
    a { color:#7b6ef6; }
    @media only screen and (max-width:600px) {
      .email-wrapper { width:100% !important; }
      .header-pad    { padding:24px 20px !important; }
      .section-pad   { padding:20px 20px 10px !important; }
      .card-pad      { padding:0 12px !important; }
      .footer-pad    { padding:20px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:20px 0;background:#f0eff8;">

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f0eff8;">
  <tr><td align="center">
  <table class="email-wrapper" width="680" cellpadding="0" cellspacing="0" border="0"
         style="max-width:680px;background:#f8f7f4;">

    <!-- ══ GRADIENT TOP BAR ══ -->
    <tr><td style="height:4px;
                   background:linear-gradient(90deg,#7b6ef6,#00d4aa,#f7c94b);
                   border-radius:12px 12px 0 0;">
    </td></tr>

    <!-- ══ HEADER ══ -->
    <tr><td class="header-pad"
            style="background:#ffffff;border-bottom:1px solid #e8e6e1;
                   padding:36px 40px 28px;">

      <!-- Logo row -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:20px;">
        <tr>
          <td>
            <table cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="width:32px;height:32px;
                           background:linear-gradient(135deg,#7b6ef6,#00d4aa);
                           border-radius:8px;text-align:center;vertical-align:middle;
                           font-size:16px;line-height:32px;">⚡</td>
                <td style="padding-left:10px;font-family:'Syne',sans-serif;font-size:13px;
                           font-weight:700;letter-spacing:0.12em;text-transform:uppercase;
                           color:#9898b0;">AI PULSE</td>
              </tr>
            </table>
          </td>
          <td align="right">
            <span style="font-family:'DM Mono',monospace;font-size:11px;color:#9898b0;
                         background:#f5f4f9;border:1px solid #e2e0f0;
                         padding:4px 10px;border-radius:4px;letter-spacing:0.05em;">
              WEEK OF ${weekBadge}
            </span>
          </td>
        </tr>
      </table>

      <!-- Title -->
      <div style="font-family:'Syne',sans-serif;font-size:28px;font-weight:800;
                  line-height:1.2;color:#1a1a2e;margin-bottom:10px;letter-spacing:-0.02em;">
        This Week in
        <span style="background:linear-gradient(90deg,#7b6ef6,#00a884);
                     -webkit-background-clip:text;-webkit-text-fill-color:transparent;
                     background-clip:text;">AI Engineering</span>
      </div>

      <!-- Intro -->
      <div style="font-size:14px;color:#6b6b8a;line-height:1.7;
                  font-weight:400;font-family:'DM Sans',sans-serif;max-width:520px;">
        Hand-picked signal from the AI landscape — models, tools, agents, infrastructure, and open source.
        Built for engineers who need to stay sharp without drowning in noise.
      </div>

      <!-- Stats row -->
      <table cellpadding="0" cellspacing="0" border="0"
             style="margin-top:20px;padding-top:20px;border-top:1px solid #eeecf5;">
        <tr>
          <td style="padding-right:32px;">
            <div style="font-family:'Syne',sans-serif;font-size:22px;font-weight:800;color:#1a1a2e;">
              ${stats.total_insights}
            </div>
            <div style="font-family:'DM Mono',monospace;font-size:10px;color:#9898b0;
                        text-transform:uppercase;letter-spacing:0.08em;margin-top:2px;">Insights</div>
          </td>
          <td style="padding-right:32px;">
            <div style="font-family:'Syne',sans-serif;font-size:22px;font-weight:800;color:#1a1a2e;">
              ${stats.days_covered}
            </div>
            <div style="font-family:'DM Mono',monospace;font-size:10px;color:#9898b0;
                        text-transform:uppercase;letter-spacing:0.08em;margin-top:2px;">Days Covered</div>
          </td>
          <td>
            <div style="font-family:'Syne',sans-serif;font-size:22px;font-weight:800;color:#1a1a2e;">
              ${stats.categories_count}
            </div>
            <div style="font-family:'DM Mono',monospace;font-size:10px;color:#9898b0;
                        text-transform:uppercase;letter-spacing:0.08em;margin-top:2px;">Categories</div>
          </td>
        </tr>
      </table>

    </td></tr>

    <!-- ══ BODY BACKGROUND WRAPPER ══ -->
    <tr><td style="background:#f8f7f4;padding-bottom:8px;">

      <!-- ══ SECTIONS ══ -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td>${sectionsHTML}</td></tr>
      </table>

      <!-- ══ BUILD BOX ══ -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td>${buildBoxHTML}</td></tr>
      </table>

      <!-- ══ SPACER ══ -->
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td style="height:20px;"></td></tr>
      </table>

    </td></tr>

    <!-- ══ FOOTER ══ -->
    <tr><td class="footer-pad"
            style="padding:28px 40px;border-top:1px solid #e8e6e1;background:#ffffff;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td>
            <div style="font-family:'Syne',sans-serif;font-size:14px;
                        font-weight:700;color:#1a1a2e;">Rahul Saini</div>
            <div style="font-family:'DM Mono',monospace;font-size:10px;
                        color:#9898b0;letter-spacing:0.06em;margin-top:3px;">
              AI Weekly Pulse · Editor
            </div>
          </td>
          <td align="right">
            <div style="font-size:11px;color:#9898b0;
                        font-weight:400;font-family:'DM Sans',sans-serif;line-height:1.7;">
              Generated · ${formattedDate}<br>
              Powered by AI Research Agent
            </div>
          </td>
        </tr>
      </table>
    </td></tr>

    <!-- ══ GRADIENT BOTTOM BAR ══ -->
    <tr><td style="height:3px;
                   background:linear-gradient(90deg,#7b6ef6,#00d4aa,#f7c94b);
                   border-radius:0 0 12px 12px;">
    </td></tr>

  </table>
  </td></tr>
</table>

</body>
</html>`;

// ── 11. RETURN OUTPUT ────────────────────────────────────────
return [{
  json: {
    subject: subject,
    message: html
  }
}];