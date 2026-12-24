---
name: no-drive-upload
description: Do not upload to Google Drive; the connected Drive account is not the user's and they want nothing tied to it
metadata:
  type: feedback
---

On 2026-12-02 the user asked about uploading finished videos and thumbnails to Google Drive, then cancelled it: "no, no need", and asked for everything tied to that Drive account to be removed. The Drive connector in the session belongs to another account, not the user's.

**Why:** the user does not want their files or workflow tied to that account.

**How to apply:** keep deliveries local (`out/`). Do not use the Google Drive connector for this project and do not propose rclone or Drive uploads again unless the user brings it up. The test upload was trashed the same day.
