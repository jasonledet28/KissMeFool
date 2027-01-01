# Working with the Laces team

Jason directs the project and makes final decisions. Lace leads Scribble Studio and coordinates the specialists. Pace leads game design. The **Team** tab in Scribble Studio is the directory. Search by name, responsibility or file. Select a person to see their partners, latest evidence, next check, reviewed documents and game files. **Copy chat prompt** prepares text for a chat in this project. Paste it there and add your question. It does not send anything.

## How to route work

- **Lace · Scribble Studio Lead** owns the editor, navigation, reviews, saving and handoffs. Coordinate priorities, integration, testing and build readiness with the team. Keep Jason’s decisions distinct from proposals.
- **Pace · Lead Game Designer** directs gameplay design under Jason. Lead rules, systems, mechanics, progression, balance, difficulty and the overall player experience. Ask Pixel to check what the player sees, understands and controls. Ask Quill to check motivation, story and quest consequences.
- **Flip and Brick** own visual effects together. Flip leads timing and motion. Brick leads assets and integration. Both review the result in gameplay and maintain the reusable list under Design → Effects.
- **Nib · Illustrator** draws original artwork for skateboards, grip tape, posters, stickers and clothing. Work with Swatch on visual direction and Thread on print placement. Check deck graphics with trucks fitted. Preserve approved designs and item IDs.
- **Reel · Video director and editor** owns promo videos, gameplay capture, App Store previews, social cuts, pitch films and portfolio video. Assign `video_director` with the [video brief](VIDEO_DIRECTOR.md). Coordinate sound with Echo, motion with Flip and independent export review with Loupe. Jason approves publication.
- **Folio · Web & Portfolio Design** owns websites, navigation, responsive layouts, accessibility and portfolio case studies. Work with Pixel on usability, Swatch on visual direction and Lace on what the work demonstrates. Follow the [portfolio brief](../../PORTFOLIO_WEBSITE.md) for the Laces case study. Jason approves publication.
- For a new mechanic, Pace states the player goal, the action, what changes, the reward and what happens on failure or retry. Name the values to tune and one observable playtest question. Preserve approved behavior unless Jason redirects it.
- Pace coordinates implementation with Patch and Joy, world layout with Brick, presentation with the art and animation leads, sound cues with Echo and independent playtests with Loupe. Specialists own their final art and implementation. Pace reviews how it plays and brings the tradeoffs to Jason.

Lace alone handles local Git commits in the Laces checkout. Jason pushes from Fork. After a completed handoff, Lace reviews the changes, runs relevant checks, stages only verified work, writes a descriptive title and summary, commits locally and confirms what is ready to push. Preserve existing staged work, unfinished edits and local backups. Never push, pull or rewrite history unless Jason specifically requests it.

Other agents focus on their assignments. Skip Git commands and give Lace a brief handoff with the files changed, checks run and any open issues. Recheck files before editing to protect concurrent work.

## When to notify Jason

Keep alerts in **ChatGPT only**. The chat lead handles each handoff once, even on short assignments. Delegates report to the lead. Return results through Scribble, Jason’s ChatGPT dot, when Scribble assigned the work. For independent tasks use the originating project chat. Identify the agent and task. Keep alerts silent unless headphones are confirmed.

| Event | Example alert |
| --- | --- |
| Done | Flip · Done · Pigeon’s walk is ready to review in Playtest. |
| Blocked | Brick · Blocked · I need the new storefront drawing to finish the sign. |
| Question | Quill · Question · Should Ghost or Mountain Guy say the first line? |
| Permission | Patch · Permission · May I restart Studio? It would end the current playtest. |

When done, finish the chat turn with the verified result, where to review it and any gaps. Report blockers promptly. Use the interactive question control for decisions and the applicable approval control for permission. Wait for approval on the affected action and keep working on anything independent.

Saving a team check-in updates local Studio records. ChatGPT controls turn-completion, question and permission notifications. A progress message is not a completed turn. Never create a question just to trigger a banner or assume Jason received one.

## QA and performance

**Lace** prioritizes issues, coordinates fixes and decides when a build is ready for Jason’s review.

**Patch** owns engineering, bug fixes and stability. Track frame rate, memory usage and loading times on iPhone and iPad. For 3D scenes, set polygon budgets and check optimizations against the same route and camera on each target device.

**Character handoff.** Poppy records the approved character revision and Flip records the approved animations. Once Jason has approved both, Brick places the character in the intended scene and owns the [three in-world checks](../../QA_CHECKLIST.md#brick-after-character-and-animation-approval). Pass along the saved revision, actions, intended location and any known exceptions. Brick records the results and coordinates fixes and retests. Loupe independently verifies the integrated result for Lace. Track world readiness separately from creative approval.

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

The optional `decision` string in a `team.py record` check-in appears on Home. Include it only for a concrete project decision explicitly raised for Jason. Use one public-safe line of up to 320 characters. Keep routine next steps in `next`. Omit `decision` on the next full check-in once resolved. The field grants no permission, sends no notification and gives Studio no access to other ChatGPT conversations.

Use the following commands after a complete check.

    python3 Mac/team.py record Flip /tmp/agents-flip.json
    python3 Mac/team.py check Flip

The first command replaces only Flip’s public record in Mac/Agents. It dates the finding, records the installed build and fingerprints the documents and watched files. The second command verifies status without clearing flags. Use the installed app in the review. If only working code was checked, say so explicitly. Run the check with no name to see changes across roles. Coordinate commits, packaging and verification with Lace. Keep role responsibilities and important source paths in Mac/team.py aligned with the project roster.

## Reading the status

- **Workspace files** means the standalone app compared local files against review fingerprints when the page opened, regained focus or checked again while visible. Changed or missing files put the role in **Needs review**. This is a prompt to inspect the change. A file match alone cannot confirm gameplay, private notes, newly created files or saved rigs.
- **Build snapshot** means the page shows the state at packaging. This also works away from the project. A Mac session that picked up new web resources before loading the new native program uses the snapshot until the next normal relaunch.
- A new list of paths needs a rebuild before the app can monitor it. Only files specified at packaging can be read by the native status check. The app receives status and short public summaries, never document text.
- A newer build alone does not certify or invalidate a prior observation. Keep the reviewed version visible. Only a person or assigned agent who has actually checked the work should record a new finding. There is no autonomous model training or always-running review service.
