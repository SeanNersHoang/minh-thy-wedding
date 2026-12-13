# Working on this repo

This is Minh & Thy's wedding website (minhthywedding.com), served by GitHub Pages from `main`.

## How the owner wants every change delivered

The owner does not want to click anything. For every change, without asking first:

1. Make the change on a new branch.
2. Open a pull request against `main` (use the REST API: `gh api repos/SeanNersHoang/minh-thy-wedding/pulls ...`).
3. Merge the pull request yourself right away (squash merge via
   `gh api -X PUT repos/SeanNersHoang/minh-thy-wedding/pulls/<n>/merge -f merge_method=squash`).
   If merging is blocked, tell the owner immediately.
4. In your reply, give both:
   - the pull request link, and
   - a preview link for the merged commit:
     `https://raw.githack.com/SeanNersHoang/minh-thy-wedding/<full commit sha>/index.html`
     (add `#schedule` etc. to jump to the section that changed).

The `.github/workflows/pr-preview.yml` workflow also posts preview links as a comment on each PR.

## Notes

- Site content (both English and Vietnamese) lives in `js/data.js`; rendering is in `js/app.js`; styles in `css/styles.css`.
- Keep English and Vietnamese text in sync when changing content.
- All asset paths are relative — keep them that way so the preview links work.
