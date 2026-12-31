# Archive v1.22.0

- Check the saved revision on visible tabs every minute. Reuse unchanged results without rebuilding the list or writing browser storage.
- Preserve the last usable list on slow responses. Allow 45 seconds per background refresh.
- Support change-triggered publication with a twice-hourly fallback. Skip upload and deployment when the deployed commit and public data match.
- Publish revision.json alongside the bootstrap and update the build actions.
