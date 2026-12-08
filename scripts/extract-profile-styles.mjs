import fs from 'node:fs';
const source=fs.readFileSync('design-references/collaborator-profile.html','utf8');
const css=source.match(/<style>([\s\S]*?)<\/style>/)[1];
const between=(a,b)=>css.slice(css.indexOf(a),css.indexOf(b));
const vars=css.match(/:root\s*{([\s\S]*?)}/)[1];
const parts=[between('.btn {','/* ===================================================================== */\n    /* 6.'),between('.breadcrumb-bar {','    .site-footer {'),between('.form-group {','    .toast-container {'),between('@media (max-width: 960px)','    #viewport-shell.mobile-frame .container')];
fs.writeFileSync('src/styles/collaborator-profile.css',`.profile-page {\n${vars}\n font-family:system-ui,sans-serif; line-height:1.55; padding:1rem 0 3rem; color:var(--text-main);\n .profile-container { max-width:1120px; margin:auto; padding:0 20px; }\n h1,h2,h3,p { margin-top:0; }\n ${parts.join('\n')}\n}\n`);
