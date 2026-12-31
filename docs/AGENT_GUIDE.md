# Working with the Laces team

Jason directs the game. Lace coordinates the specialists. The **Agents** tab in Scribble Animator is the directory. Search by name, responsibility or file. Select a person to see their partners, latest evidence, next check, reviewed documents and game files. **Copy chat prompt** prepares text for a chat in this project. Paste it there and add your question. It does not send anything.

## QA and performance

**Lace** prioritizes issues, coordinates fixes and decides when a build is ready for Jason’s review.

**Patch** owns engineering, bug fixes and stability. Track frame rate, memory usage and loading times on iPhone and iPad. For 3D scenes, set polygon budgets and check optimizations against the same route and camera on each target device.

**Loupe** finds and reproduces bugs, tests gameplay, missions and controls, and checks visuals and animation for regressions. Independently repeat the failing steps on Patch’s fixed build. Report the device, build, settings, result and untested cases to Lace. Label desktop previews separately from measurements on iPhone and iPad.

## Before every assignment

Read the workspace AGENTS.md and follow its specialist assignments. From the studio workspace or its Laces checkout run the following, replacing Flip with the assigned name.

    python3 Mac/team.py check Flip

Read the listed documents relevant to this role and task. Check new or missing material, linked briefs and the latest feedback, including entries that supersede earlier decisions. Search for new role documents outside the list. Read the actual sources. Check local edits, the installed version, any open session and the saved state relevant to the request. In particular, character work starts with the saved standalone rig. The check command shows working and installed versions. It cannot determine what an open window has loaded or what a playtest looks like.

Report what is confirmed, what is inferred and what still needs a check. Consult a partner when the change crosses responsibilities. Read the evidence again if the game changes during the assignment. Turn lessons from approved feedback into checks for other relevant characters and features. Preserve intentional exceptions. Ask Swatch to maintain the feedback log and Loupe to review the integrated result independently.

## After a full review

Prepare a small local JSON file. Start with the role’s existing reading list, recheck it and include only actual reading. Paths start at the studio workspace. Keep private files, correspondence, excerpts, names of confidential sources and personal information out of published records. If the task covered only one detail of the role, leave the existing check-in intact.

    {
      "read": ["AGENTS.md", "ART_DIRECTION.md", "FEEDBACK_LOG.md", "Laces/docs/ANIMATION_REVIEW.md"],
      "finding": "Write one specific observation and how you checked it.",
      "next": "Name the next test or decision."
    }

Use the following commands after a complete check.

    python3 Mac/team.py record Flip /tmp/agents-flip.json
    python3 Mac/team.py check Flip

The first command replaces only Flip’s public record in Mac/Agents. It dates the finding, records the installed build and fingerprints the documents and watched files. The second command verifies status without clearing flags. Use the installed app in the review. If only working code was checked, say so explicitly. Run the check with no name to see changes across roles. Coordinate commits, packaging and verification with Lace. Keep role responsibilities and important source paths in Mac/team.py aligned with the project roster.

## Reading the status

- **Workspace files** means the standalone app compared local files against review fingerprints when the page opened, regained focus or checked again while visible. Changed or missing files put the role in **Needs review**. This is a prompt to inspect the change. A file match alone cannot confirm gameplay, private notes, newly created files or saved rigs.
- **Build snapshot** means the page shows the state at packaging. This also works away from the project. A Mac session that picked up new web resources before loading the new native program uses the snapshot until the next normal relaunch.
- A new list of paths needs a rebuild before the app can monitor it. Only files specified at packaging can be read by the native status check. The app receives status and short public summaries, never document text.
- A newer build alone does not certify or invalidate a prior observation. Keep the reviewed version visible. Only a person or assigned agent who has actually checked the work should record a new finding. There is no autonomous model training or always-running review service.
