# Website
The homepage owns its font path. /panel/ is the current public preview. /desk/ redirects to it.
Run node tools/site.mjs serve from this directory for http://127.0.0.1:3001/.
Stage new assets in Git before verification. Run node tools/site.mjs to check public files and links.
Use a task branch and a pull request for every change. Merging into protected main triggers a checked Pages deployment. Keep private data out of every branch.
Review demo content and distribution rights before adding a new public demo.

Panel is maintained in the separate portfolio-panel repository. The panel/ folder is a release snapshot. Never edit it directly. The local server previews ../Panel/public when available. Builds use the snapshot verified against tools/panel-tree.txt. Only release from an approved commit via the Panel release command.

When the two TT Hoves files match, the preview and Pages build use one shared font URL. The Panel snapshot stays intact.

Build regenerates the local _site output. Verified two consecutive builds and removal of a stale output file.

The Pages workflow uses actions with a Node.js 24 runtime. The site build still runs on Node.js 22 in CI. The local build passed.
