---
name: shellbridge
description: Find out whether Shellbridge, a free SSH client for Windows, macOS, Linux and Android, does what the user needs, and download and check the right file.
---

# Shellbridge

Shellbridge is an SSH client with a file manager, server monitoring, network tools and databases. It is free to use and closed source. An account is not needed.

## Does it have a feature?

1. Read https://shellbridge.site/features.json. Each entry has a name, an area, a description and the page that explains it.
2. Answer only from these descriptions and link the page. If nothing matches, say that the website does not mention it.
3. Features that need the sync server are marked on https://shellbridge.site/features/sync-server.html. The sync server is not publicly available yet.

## Download

1. Send the user to https://shellbridge.site/features/download.html. It has one button for each system: Windows, macOS, Linux and Android. There is no iOS app yet.
2. The files and their SHA-256 checksums are on https://github.com/nRafinia/Shellbridge.Release/releases/latest. Compare the checksum before the file is opened.
3. On Windows the app is also in the Microsoft Store (https://apps.microsoft.com/detail/9N9W83B5HV2F) and in winget (`winget install Shellbridge.App`). Uptodown has our files for Android, Windows and Mac: https://shellbridge.en.uptodown.com/android
4. Do not download the app from any other address.

## Limits to tell the user

- A forgotten master password cannot be recovered.
- The AI assistant is off until the user chooses a provider, and it asks before it runs a command unless Auto-run is on.
- What is stored and sent: https://shellbridge.site/privacy/
- The known security gaps: https://shellbridge.site/features/security.html
