# Website
This repository serves ezerski.design. Treat every committed file as public.
Preserve CNAME, .nojekyll, the /desk/ redirect and the existing /panel/ experience.
Keep homepage assets independent of case assets. Only reviewed static demos belong under each case's demo directory. Never copy a private repository or backend. Confirm before publishing.


## Orca workflow
Respond in Russian. Check the current branch and working tree before editing. Read the local handoff and project instructions. Preserve unrelated work.
Start every change on a task branch from updated main. Use separate Git worktrees for simultaneous edits. Keep unrelated UI and behavior intact.
Merge into main only through a pull request. Never push directly to main, force-push it or delete it. These rules also apply to administrators.
Test affected scenarios and run the project's checks. Update the handoff with decisions, verification and outstanding work. Report what remains unverified.
Commit related changes together. Get approval before publishing, merging into main or deleting important data. Never force-push shared branches.
Enable local checks after cloning with git config core.hooksPath .githooks. For rollback use a new branch and git revert, then verify before merging.

Panel is maintained in the separate portfolio-panel repository. The panel/ folder is a release snapshot. Never edit it directly. The local server previews ../Panel/public when available. Builds use the snapshot verified against tools/panel-tree.txt. Only release from an approved commit via the Panel release command.
