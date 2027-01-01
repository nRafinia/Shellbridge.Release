<p align="center"><img src="docs/assets/icon-256.png" alt="Shellbridge logo" width="128" height="128"></p>

<h1 align="center">Shellbridge</h1>

<p align="center"><strong>A cross-platform SSH client with server monitoring, fleet automation, an AI assistant that asks first, and optional end-to-end encrypted sync.</strong></p>

<p align="center">
<a href="https://github.com/nRafinia/Shellbridge.Release/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/nRafinia/Shellbridge.Release?color=f2a900&label=release"></a>
<a href="https://github.com/nRafinia/Shellbridge.Release/releases"><img alt="Downloads" src="https://img.shields.io/github/downloads/nRafinia/Shellbridge.Release/total?color=8fb573"></a>
<img alt="Platforms" src="https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20Android-a59c8c">
</p>

<p align="center"><a href="https://shellbridge.site/">Website</a> &middot; <a href="https://shellbridge.site/features/download.html">Download page</a> &middot; <a href="https://shellbridge.site/features/">All features</a> &middot; <a href="https://shellbridge.site/features/sync-server.html">Sync server</a></p>

<p align="center"><img src="docs/assets/shots/monitor.webp" alt="Shellbridge Monitor with live CPU, memory, network and load charts and a process list" width="820"></p>

<p align="center">
<img src="docs/assets/shots/ai-story.webp" alt="Terminal with the AI assistant asking approval to run a command" width="270">
<img src="docs/assets/shots/fleet-approval.webp" alt="Fleet running a script on many servers" width="270">
<img src="docs/assets/shots/team-vaults.webp" alt="Team vaults" width="270">
</p>

## Download

Get the file for your system from the [latest release](https://github.com/nRafinia/Shellbridge.Release/releases/latest). Files are named `Shellbridge-<version>-<os>-<arch>.<ext>`.

| Platform | File | Notes |
| --- | --- | --- |
| Windows (x64) | `Shellbridge-<version>-windows-x64.zip` | Unzip, keep the files together and run `Shellbridge.App.exe` |
| macOS (Apple Silicon) | `Shellbridge-<version>-macos-arm64.zip` | Contains `Shellbridge.app` |
| macOS (Intel) | `Shellbridge-<version>-macos-x64.zip` | Contains `Shellbridge.app` |
| Linux (x64) | `Shellbridge-<version>-linux-x64.tar.gz` | A folder with the program and its libraries; keep them together |
| Linux (arm64) | `Shellbridge-<version>-linux-arm64.tar.gz` | A folder with the program and its libraries; keep them together |
| Android | `Shellbridge-<version>-android.apk` | Sideload the APK (`-android-unsigned.apk` if the release was built without signing keys) |

Installers, stores and scripts (only the Microsoft Store copy is signed, see [Installers](#installers)):

| Platform | File | Notes |
| --- | --- | --- |
| Windows (x64) | `Shellbridge-<version>-setup-x64.exe` | Setup for the current user, no administrator rights needed |
| Windows, Microsoft Store | [Shellbridge in the Microsoft Store](https://apps.microsoft.com/detail/9N9W83B5HV2F) | Windows 10 and 11 (x64), updated through the Store |
| Windows, winget | `winget install Shellbridge.App` | The same setup, hash checked by winget |
| Windows script | `install.ps1` | Downloads and runs the setup silently |
| Windows, Uptodown | [Setup on Uptodown](https://shellbridge.en.uptodown.com/windows) | We upload each version there ourselves |
| Linux, with system updates | [Our signed repository](#linux-repository) for apt, dnf and zypper | New versions come with your system updates |
| Debian, Ubuntu | `shellbridge_<version>-1_amd64.deb`, `shellbridge_<version>-1_arm64.deb` | `sudo apt install ./<file>` |
| Fedora, RHEL, openSUSE | `shellbridge-<version>-1.x86_64.rpm`, `shellbridge-<version>-1.aarch64.rpm` | `sudo dnf install ./<file>` |
| macOS | `Shellbridge-<version>-mac-arm64.dmg`, `Shellbridge-<version>-mac-x64.dmg` | Drag Shellbridge to Applications |
| macOS, Uptodown | [Disk image on Uptodown](https://shellbridge.en.uptodown.com/mac) | Apple Silicon only |
| Android, Uptodown | [APK on Uptodown](https://shellbridge.en.uptodown.com/android) | The same APK |
| Linux and macOS script | `install.sh` | Installs for the current user, no root |
| Server agent (Linux x64, arm64) | `shellbridge-agent-<version>-linux-x64.tar.gz`, `shellbridge-agent-<version>-linux-arm64.tar.gz` | A small program for a server, see [Server agent](#server-agent) |
| Server agent installer | `install-agent.sh` | Installs the agent as a systemd service on a Linux server |

If a release lacks a file for your system, check an earlier one. The [website download page](https://shellbridge.site/features/download.html) lists what the latest release contains and links each file directly.

### Install notes

- **Windows:** unzip into an empty folder, keep the files together and run `Shellbridge.App.exe`.
- **macOS:** unzip and move `Shellbridge.app` to Applications. The app is only ad-hoc signed and not notarized, so macOS blocks the first launch of a downloaded copy. Right-click the app and choose Open, or remove the quarantine flag once:
  ```
  xattr -dr com.apple.quarantine Shellbridge.app
  ```
- **Linux:** needs a desktop with X11 or Wayland/XWayland.
  ```
  tar xzf Shellbridge-<version>-linux-x64.tar.gz
  ./Shellbridge/Shellbridge.App
  ```
  The archive also holds `shellbridge.desktop` and `shellbridge.png` for a menu entry: copy them to `~/.local/share/applications/` and `~/.local/share/icons/`, and set `Exec=` to the absolute path of `Shellbridge.App`.
- **Android:** open the APK on the device and allow installs from your browser or file manager when asked. Version 0.8.0 has a new application id, so Android installs it next to 0.7.0 as a separate app with its own data. Move your profile with sync, a QR code or Backup before you remove the old app.

### Installers

None of the installers, packages and scripts is code-signed. The files are checked against `SHA256SUMS.txt` of the same release by the scripts, which catches a damaged download but not a replaced release.

- **Windows setup:** run `Shellbridge-<version>-setup-x64.exe`. It installs for the current user without administrator rights. Windows SmartScreen shows "Windows protected your PC" because the setup is not signed: choose More info, then Run anyway. Silent install: `Shellbridge-<version>-setup-x64.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART`. A newer setup upgrades in place.
- **Windows, from PowerShell:**
  ```
  irm https://github.com/nRafinia/Shellbridge.Release/releases/latest/download/install.ps1 | iex
  .\install.ps1 -Version <version>
  .\install.ps1 -Uninstall
  ```
  The last two run on a saved copy of the script. It needs Windows PowerShell 5.1 or PowerShell 7, and stops when Shellbridge is running. It installs 0.5.0 and newer.
- **Linux, Debian and Ubuntu:** `sudo apt install ./shellbridge_<version>-1_amd64.deb`. **Fedora, RHEL, openSUSE:** `sudo dnf install ./shellbridge-<version>-1.x86_64.rpm`. Use the `arm64` or `aarch64` file on ARM. To update, install the newer file, or use the repository below.
- <a id="linux-repository"></a>**Linux, from our repository:** updates arrive with your system updates. For x64 and ARM64. Key fingerprint: `3D91 9E8D DD8F 636E 2BED D29B B107 579D B944 2E89`.
  ```
  # Debian, Ubuntu
  sudo curl -fsSL --create-dirs -o /etc/apt/keyrings/shellbridge.asc https://shellbridge.site/linux/shellbridge.asc
  sudo curl -fsSL -o /etc/apt/sources.list.d/shellbridge.sources https://shellbridge.site/linux/shellbridge.sources
  sudo apt update
  sudo apt install shellbridge

  # Fedora, RHEL
  sudo curl -fsSL -o /etc/yum.repos.d/shellbridge.repo https://shellbridge.site/linux/shellbridge.repo
  sudo dnf install shellbridge

  # openSUSE
  sudo zypper addrepo https://shellbridge.site/linux/shellbridge.repo
  sudo zypper install shellbridge
  ```
- **Linux and macOS, from a shell, no root:**
  ```
  curl -fsSL https://github.com/nRafinia/Shellbridge.Release/releases/latest/download/install.sh | sh
  sh install.sh --version <version>
  sh install.sh --uninstall
  ```
  The last two run on a saved copy of the script. It installs to `~/.local/opt/shellbridge` on Linux (with a menu entry) and to `~/Applications/Shellbridge.app` on macOS.
- **macOS disk image:** open the `.dmg` and drag Shellbridge to Applications. The app is not notarized: right-click and choose Open, or use System Settings > Privacy & Security > Open Anyway.
- Uninstalling never removes your profile and settings.
- **winget:** `winget install Shellbridge.App`, and `winget upgrade Shellbridge.App` for a newer version. It uses the same setup.
- A Homebrew cask (`shellbridge.rb`) is attached to each release as a file only. It is not in the Homebrew catalogue, so `brew install` does not find Shellbridge yet.

### Verify the download

Each release includes `SHA256SUMS.txt`. Put it next to the file and run:

```
sha256sum -c SHA256SUMS.txt --ignore-missing      # Linux
shasum -a 256 -c SHA256SUMS.txt --ignore-missing  # macOS
Get-FileHash .\Shellbridge-<version>-windows-x64.zip -Algorithm SHA256   # Windows PowerShell, compare by eye
```

### Requirements

- Windows 10 or newer, x64
- macOS 11 or newer, Apple Silicon or Intel
- Linux x64 or arm64 with a desktop (X11 or Wayland/XWayland)
- Android 7.0 or newer (arm64 or x64)

## Highlights

- **One window for the whole job:** SSH, SFTP, Windows shares, OneDrive, Dropbox, port forwarding, server Monitor, uptime checks, a dashboard, systemd, cron, containers, KVM, restic backups, databases and Fleet scripts, instead of a terminal plus five other tools.
- **Zero-knowledge sync:** the sync server only ever stores ciphertext and opaque key envelopes.
- **Post-quantum vault keys:** Post-quantum protection for your vault keys: ML-KEM-768 together with X25519.
- **An AI assistant that asks first:** off until you add a provider, and every command needs your approval unless you turn on Auto-run for a tab.
- **Servers behind a firewall:** an optional agent dials out to the sync server, so you reach a Linux server without opening a port on it.
- **Teams:** shared vaults with Owner, Admin, Editor and Viewer roles and pinned member keys.
- **Desktop and phone:** the same app on Windows, macOS, Linux and Android.
- **Its own terminal engine:** truecolor, mouse reporting, 16 panes per workspace, tmux integration and 8 themes.

## Features

217 features at the time of writing. Open an area for the list; the [website](https://shellbridge.site/features/) has the same list with details and screenshots.

### Connect

<details>
<summary><strong>Hosts</strong> (21)</summary>

- **SSH sessions.** Password, key, certificate, keyboard-interactive and ssh-agent logins, with host key checks.
- **Telnet.** Telnet hosts for switches, routers and older gear.
- **Serial ports.** Baud rate, parity, stop bits and flow control (none, XON/XOFF, RTS/CTS). Desktop only.
- **WSL hosts.** Open a WSL distribution as a host with its own user and start directory, or import your distributions.
- **Terminal type, encoding and keep-alive.** Per host: the TERM value, the character set and the SSH keep-alive interval.
- **Automatic reconnect.** Terminals, remote desktops and the file manager reconnect on their own when the connection is lost: after 1, 2, 5, 10, 20 and 30 seconds, then every 30 seconds for ten minutes, at once when the network comes back or the device wakes. It never asks for a password or a host key: if one is needed you get the normal Reconnect button. Switch it off per host or group.
- **Environment variables and sets.** Per-host variables, plus named environment sets that you attach to hosts and groups.
- **Hosts, groups and tags.** Nested groups with inherited settings, tags, search, sorting and a card or list view.
- **Quick connect.** Type user@host:port or an ssh command line in the Hosts page and press Enter.
- **OS icons and detection.** Hosts show the operating system icon, detected from the server when you connect.
- **Online and offline dots.** A green or grey dot per host in the Hosts list, checked in the background (you can turn it off).
- **Wake-on-LAN.** Send a magic packet from the host menu, or wake the machine before connecting and wait for it.
- **Ping, traceroute and port check from the host menu.** Right from a host, no typing.
- **Cloud account import.** Import servers from AWS EC2, DigitalOcean, Hetzner Cloud, Azure, Google Cloud and Tailscale.
- **Saved cloud API tokens.** The host import can save the API token of Hetzner Cloud, DigitalOcean, Azure, Google Cloud or Tailscale in the keychain (off by default) and pick it next time. They sync like other keychain items.
- **Import from other tools.** Termius exports, OpenSSH config with known_hosts and keys, PuTTY (including the Windows registry) and CSV.
- **One page for servers, files and databases.** The Hosts page shows your groups as a tree on the side, with the servers, file sources and databases of each group inside it. Filter by type, add anything from one "+ Add" that asks what you want, and type user@host in the search box to connect.
- **Countdown on Reconnect.** The Reconnect button shows when the next automatic try starts.
- **From a host to everything about it.** The menu of a host opens network tools for it, adds an uptime check, and shows its monitor, port forwards, backups, logs and known key, with a way back to the host. A found device can be added to Hosts.
- **Filter hosts by key.** See which hosts use a key, from the Keychain or by typing key:name in the Hosts search box.
- **MikroTik routers by MAC address.** Find MikroTik routers on your local network and open their terminal, even without a usable IP address. Only the login is protected: what you type and see travels in plain text on that network.

</details>

<details>
<summary><strong>Terminal</strong> (27)</summary>

- **Local shell.** ConPTY on Windows, a pseudo-terminal on Linux and macOS. Choose the shell and a start directory.
- **PowerShell shell integration.** Local PowerShell sessions can report where each command starts and ends.
- **Terminal profiles.** Reusable terminal looks you assign to hosts and groups.
- **Own xterm engine.** Truecolor, alternate screen, scroll regions, bracketed paste, wide characters and scrollback, written for Shellbridge.
- **Mouse reporting.** Normal, button-event and any-event tracking in SGR and urxvt encodings, focus events and alternate scroll.
- **Links, clipboard and dynamic colours.** Understands OSC 8 hyperlinks, OSC 52 clipboard writes and OSC 4, 10, 11 and 12 colour changes.
- **Search the scrollback.** Find text with case-sensitive, regular-expression and backwards options.
- **Cursor, scrollback and bell options.** Scrollback lines, cursor style and blink, line height, bold-is-bright and the bell behaviour.
- **Readable colours.** Colour pairs that would be unreadable are adjusted for you. You can switch it off.
- **Eight terminal themes.** Default, Solarized Dark and Light, Dracula, Nord, Monokai, One Dark and Gruvbox Dark, plus a light or dark app theme.
- **Fonts.** Bundled Cascadia Mono, or any installed monospace font, with a per-host override.
- **Right-to-left text.** The renderer shapes right-to-left scripts such as Persian, Arabic and Hebrew.
- **Keyword highlighting.** Colour words such as errors and warnings with your own rules, optionally inside full-screen apps.
- **Triggers.** React to output: highlight a line, show a notification or send fixed text. Scope a trigger to hosts or groups.
- **Copy and paste options.** Copy on select, right-click paste, Ctrl+C/V/X, confirmation for multi-line paste and word separators.
- **Split panes and workspaces.** Up to 16 panes per workspace in columns, rows or a grid. Save a workspace and reopen it in one click.
- **Broadcast input.** Type once and send keystrokes to every pane of a workspace.
- **Tabs that tear off.** Drag a tab into its own window, or send it back, from the tab menu too.
- **Restored tabs.** Tabs and splits come back after you unlock the profile.
- **Tab colours and tool panels.** Colour tabs, and open Files, Containers, Notes, Snippets or the AI assistant beside the shell.
- **Smart autocomplete.** Suggestions ranked by use (frecency) on each host, with ghost text. Secrets are kept out of the history.
- **Command blocks.** Shell integration marks where each command starts and ends so you can move between them.
- **tmux sessions.** List, attach, create and kill tmux sessions from the tab, auto-attach a session per host, and set your tmux prefix.
- **Session sharing.** Share a live terminal end-to-end encrypted. Guests can ask for control, or you can allow typing for everyone.
- **Session logs and replay.** Per-host logs with bookmarks and comments, a viewer, replay and export. Team logs are encrypted.
- **Screen recording and replay.** Record what appears on a terminal tab with one button, or always for a host or group. Play it back from the Logs section with speed, a seek bar, skipping long pauses, 10-second jumps and a search that jumps to the moment. Export it as an asciinema .cast file. Only the screen is recorded, never what you type. Recordings are encrypted like the logs.
- **Server status bar.** The status bar of an SSH tab shows the connection and a live CPU reading for the server.

</details>

<details>
<summary><strong>Files</strong> (19)</summary>

- **Dual-pane SFTP file manager.** Local to remote and remote to remote, with drag and drop, filters, hidden files and a drives list.
- **More panes and type to jump.** Add panes to the file manager, up to six side by side. Copy and move go to the pane that was active before (marked Target), and Copy to and Move to list the others. Typing a file name jumps to the first entry that starts with it.
- **Transfer queue and conflict policies.** A queue with review before you start, parallel transfers you can limit, and a policy for files that already exist.
- **Edit remote files locally.** Open a remote file in your own editor and it is uploaded again when you save. Choose the program in Settings.
- **Copy and paste files.** Copy and paste files inside the file manager.
- **Root access in the file manager.** Switch an SSH pane to root through sudo. The password is asked only when sudo asks, and is never stored.
- **FTP and FTPS.** FTP hosts with explicit or implicit TLS, or anonymous login.
- **S3 buckets.** Open an S3 or S3-compatible bucket with a custom endpoint, region, and path-style option. Keys live in the keychain.
- **WebDAV servers.** Open a WebDAV server (Nextcloud, ownCloud, Apache, nginx) in the file manager over https, with resumable downloads and streamed uploads that are checked against the stored size. A file someone else changes while you copy over it is noticed before the old one is moved aside, and a server with its own certificate can be pinned. Devices on Shellbridge 0.4.1 or older cannot open a synced vault that contains a WebDAV source.
- **Copy between two servers.** Copy between two SSH servers through this device with progress, pause and cancel, or let the first server copy to the second itself in a terminal tab you can watch: rsync keeps files that already exist unless you ask it to replace them and continues interrupted files, scp replaces same-named files and asks you to confirm that first.
- **Files panel in the terminal.** Browse the current host next to your shell without leaving the tab.
- **Start folder per host.** Choose where the file manager opens for each host.
- **ZModem.** Receive and send files with sz and rz inside a terminal tab, with a progress card.
- **Rename many files at once.** See every new name before you start. Nothing is overwritten, and the last rename can be undone.
- **Find what fills a folder.** Shows what takes the space and which files have the same content. On an SSH server the server compares them, and one copy always stays.
- **OneDrive and Dropbox.** Sign in through your browser and open your drive in the file manager. A file is never replaced silently, a delete goes to the provider's recycle bin, and only your own files are asked for.
- **Windows shares (SMB).** Open a share of a Windows PC, a NAS or a Samba server as a host. The app speaks SMB 2 and 3 itself, signs and encrypts where the server can, and never uses SMB 1.
- **Nextcloud and ownCloud.** Choose Nextcloud or ownCloud in the host form, give the server and your user name, and the app builds the WebDAV address. With Nextcloud you can sign in with your browser instead of typing an app password.
- **Archives in the file manager.** Extract and compress zip, tar (gzip, bzip2, xz, zstd) and 7z. On an SSH server the server's own programs do it and nothing is downloaded; on this device the app does it. Every archive is listed and checked first, and existing files are kept unless you ask.

</details>

<details>
<summary><strong>Remote desktop</strong> (5)</summary>

- **Remote Desktop (RDP).** Embedded on Windows or in the system client. Full screen, clipboard, drive and printer redirection are per-host options.
- **VNC.** VNC hosts open in a tab with view-only, scaling and shared-session options.
- **Passwords for RDP and VNC on a phone.** Where the password manager tools cannot run, an RDP or VNC host asks for its password and says why.
- **Remote desktop page.** RDP, VNC and RustDesk hosts have a page of their own under Connect, next to Databases.
- **RustDesk hosts.** Keep RustDesk IDs next to your servers and open them in the RustDesk program installed on your device. Shellbridge does not include it and stores no password for it.

</details>

<details>
<summary><strong>Tunnels and jump hosts</strong> (5)</summary>

- **Port forwarding.** Local, remote and dynamic (SOCKS) rules that you start and stop with one click.
- **Jump hosts.** Chain hosts through as many hops as you need.
- **Proxies.** Reusable SOCKS5 and HTTP proxies, with optional login, picked per host or group.
- **Port knocking.** Send an optional knock sequence of TCP or UDP ports before connecting to an SSH or Telnet host.
- **Web pages through an SSH tunnel.** Save a host's web page and open it in your browser through a temporary tunnel on this device. It ends on stop, lock or quit.

</details>

<details>
<summary><strong>Databases</strong> (10)</summary>

- **Databases.** Browse PostgreSQL, MySQL, MariaDB, MongoDB, Redis and SQLite of a server through its SSH connection. No database port is opened to the network, the login can come from the keychain, and saved connections sync with the vault of their server.
- **Cloud databases.** Managed PostgreSQL, MySQL, MongoDB and Redis, reached directly over TLS with no server in between. The certificate is checked by default.
- **Certificates for databases.** Keep CA certificates and client certificates with their key in the Keychain and pick them in the database editor. A missing certificate stops the connection.
- **Databases on your own network.** Add a PostgreSQL, MySQL, MongoDB or Redis that you reach directly, on your computer or network, from the Hosts page, not only a cloud one.
- **Browse tables and run SQL.** Schemas, tables, views, columns, indexes and keys of PostgreSQL, MySQL and MariaDB, an SQL page and CSV export.
- **Review row changes before Apply.** Change cells, add and delete rows. Nothing is sent before Apply, Review shows the statements, and one transaction runs them or none.
- **Read-only until you say so.** Every database session starts read-only, and you switch changes on yourself.
- **Redis keys and commands.** Browse keys by pattern, read every common type as text, hex or JSON, and run commands. Dangerous ones ask first.
- **MongoDB documents.** Page through documents with a filter, projection and sort, see the indexes, and insert, replace or delete after you confirm.
- **SQLite files on a server.** Open a database file where it is, with the sqlite3 program of the server. Nothing is downloaded.

</details>

### Run your servers

<details>
<summary><strong>Monitoring</strong> (6)</summary>

- **Monitor.** Live CPU, memory, network and load charts, disks, interfaces and a process list with Kill and Force kill.
- **Monitor overview and alerts.** Watch several servers at once and get alerts for full disks, sustained high CPU and unreachable servers.
- **Monitor: GPU and disk health.** See GPU load, memory, temperature and power of NVIDIA, AMD and Intel cards, check the SMART health of every disk on demand, and get alerts for a failing disk or a hot GPU.
- **Uptime checks.** Check websites (status, text, certificate days left), TCP ports and hosts at an interval, keep the history on this device and get told when one goes down, comes back or its certificate is about to expire: by notification, webhook, ntfy, Telegram, Discord or Slack. Ping, TCP and web checks can go on while the app is locked.
- **Dashboard and wall display.** One page of widgets: servers at a glance, server load, uptime checks, quick connect, port forwards, a note and a clock. Wall mode shows them full screen for a screen on the wall, and can rotate through host groups. Server load logs in quietly to the servers you pick and never asks for a password; every widget can take a whole row. The dashboard is the same on all your devices. Domains of your website checks that run out soon are listed with the certificates.
- **Uptime alerts on your phone.** An alert found on one device shows as a notification in Shellbridge on your others, while the app is running there.

</details>

<details>
<summary><strong>Server administration</strong> (13)</summary>

- **System: systemd.** Start, stop, restart, reload, enable and disable services, optionally with sudo.
- **System: journal logs.** Filter and follow the journal of a service or the whole host.
- **Scheduler: cron.** Edit a user crontab as plain sentences with the next runs, enable, disable and run now.
- **Scheduler: updates.** See pending package updates for a server.
- **Server: firewall.** Change ufw and firewalld rules. nftables and iptables are read-only. A change that would block your SSH session is refused, and a risky change is undone by the server after 60 seconds unless a new SSH login works.
- **Server: users and SSH keys.** See a server's Linux accounts and authorized SSH keys, add or remove keys, lock accounts. Changes that would lock your own connection out are refused or ask twice. Accounts are never deleted.
- **Server: web servers and certificates.** Read nginx, Apache and Caddy sites and certificates, and enable or disable a site. The configuration is tested right after the change, and a failed test undoes it. Request a Let's Encrypt certificate with certbot in a terminal tab (you answer certbot's questions yourself), and renew or test one of the certificates certbot manages.
- **Server: WireGuard.** See WireGuard interfaces and peers of a server, and add or remove a peer without a restart. Private keys are removed on the server and never sent to the app.
- **Server: Samba.** See Samba shares, their guest and write access and the Samba users of a server, add or remove a share, and set a Samba password. A change is tested with testparm before it replaces smb.conf, and removing a share deletes no files. Password hashes are never read.
- **Server: Git repositories.** Find Git repositories on a server, see their branch, last commit, remotes and state, and create an empty bare repository. Reading never runs a program from a repository's own settings, credentials in remote URLs are removed on the server, and clone addresses can be copied.
- **Server: security check.** A read-only check of SSH settings, updates, firewall, open ports, accounts and time, with commands to copy. It changes nothing by itself.
- **Server: packages.** Search, install and remove packages on apt, dnf, zypper, pacman and apk servers. A simulation shows exactly what would be installed, upgraded and removed, protected packages such as the SSH server are never removed, and the real command runs in a terminal tab where you answer its question.
- **Processes in System admin.** The Processes tab ends or renices a process of a server and shows its open files.

</details>

<details>
<summary><strong>Containers and virtual machines</strong> (5)</summary>

- **Docker and Kubernetes.** Shell, logs, start, stop and restart for containers, grouped by compose project or namespace.
- **WSL containers (wslc).** Manage wslc containers grouped by their compose network.
- **Proxmox and Hyper-V guests.** List virtual machines from Proxmox and Hyper-V, open a console, and use the SSH button on Proxmox guests.
- **KVM machines and Podman.** Manage libvirt (KVM) machines of a server: state, power, autostart, snapshots, console and VNC through SSH. Podman containers appear beside Docker, as the login user or as root through sudo.
- **Containers panel in a tab.** A side panel in an SSH tab shows the containers of that host.

</details>

<details>
<summary><strong>Backups</strong> (2)</summary>

- **Backups with restic.** Back up folders, Docker volumes and databases of a server with restic: run now, list and browse snapshots, restore, apply keep rules, and schedule it on the server with a systemd timer or cron.
- **Backups of network devices.** Save the configuration of MikroTik, Cisco, Junos, Huawei, Aruba/HPE and FortiOS devices over SSH, now or on a schedule while the app is open and unlocked. Versions are stored encrypted and you see what changed.

</details>

<details>
<summary><strong>Fleet</strong> (3)</summary>

- **Fleet scripts.** Run one script on many servers with a concurrency limit, time limit and a rule for stopping after failures.
- **Fleet sudo, Stop and rerun.** A sudo password asked once or taken from the keychain, Stop that really kills the remote process, and rerun of failed hosts.
- **Fleet AI mode.** One restricted assistant per server. Identical commands are approved once for all hosts.

</details>

<details>
<summary><strong>Server agents</strong> (6)</summary>

- **Server agents.** Install a small program on a Linux server that dials out to the sync server, then reach that server with no open port on it. The agent only relays encrypted bytes; the SSH session still runs end to end. Needs sync server 0.6.0 or newer.
- **Files through an agent.** The file manager opens its own way through a server agent, checks the host key, and a badge shows that a file pane or a terminal goes through an agent.
- **Agent only when needed.** A host with an agent is always tried directly first. The agent is used only when that fails or does not answer within a few seconds.
- **Remove an agent.** "Remove agent" in a host's menu, and on the server shellbridge-agent uninstall (with --purge to remove its settings) and shellbridge-agent licenses.
- **Agent pre-shared key.** An extra key shared by the app and the agent, meant to keep recorded agent traffic closed to a future quantum computer. "Update..." adds it to an agent you already have.
- **Update and move agents.** Update an agent from the list when it is older than the app, or move an agent that still uses another sync server or an old address to this one.

</details>

### Tools

<details>
<summary><strong>Network tools</strong> (27)</summary>

- **Ping chart.** Continuous ping with a live chart, loss, jitter, min, average and max.
- **MTR and traceroute.** See where the path breaks, with per-hop statistics.
- **Traceroute with TCP.** Trace with TCP SYN probes to a port (443 by default) next to ICMP, for networks that drop ICMP. It runs on this device (Windows 10 2004 or later, Linux, Android) or on a server with traceroute -T, which usually needs root there.
- **DNS, subnet and port scan.** A DNS lookup of every record type, a subnet calculator and a port scan in the same window. The scan takes ranges and presets, all 65535 ports from this device, and can check which service answers.
- **Network overview.** This device, your router and the internet as three boxes with the latency between them, your adapters, and a live download and upload chart. The internet and your public IP are asked only when you press a button.
- **TCP and HTTP ping.** Time a TCP connect to a port or the answer of a web server, and see a certificate problem in plain words.
- **Local network scan.** Find the devices on your network with their name, address, latency and open ports, then ping, scan, wake or add one as a host. It scans only when you press the button. It also finds devices by their IPv6 link-local address.
- **Local network memory.** With a profile open, the scanned networks and their devices are remembered on this device only, encrypted with the profile and never synced: own names, first and last seen, a New mark, devices not seen in the last scan, a guessed type with the reason, and CSV export. Nothing is looked up online.
- **Router check and camera hints.** Press one button to see if your router is safe from the inside: open Telnet or http-only admin pages, UPnP port mappings, DNS that invents answers, a changed router and weak Wi-Fi security, each with a plain reason and what to do. A filter lists devices that may be cameras and why. It only looks, never logs in, and says what it could not check.
- **Whois.** Look up a domain or address from this device, with no server needed, or from a server you pick.
- **UPnP and Bonjour discovery.** Search for UPnP devices and Bonjour services and see them grouped by device. A device page opens only when you click it.
- **Wake on LAN tool.** Send a magic packet for any MAC address, with an optional broadcast address and port, or pick a saved host.
- **Wi-Fi scanner.** See the Wi-Fi networks around you with signal bars, channel, band, width and security, sort and filter them, and read which channel is least crowded from a chart per band. Asks for location access only when you press Scan.
- **iperf3 client.** Measure the speed to your own iperf3 server over TCP or UDP, upload or download, with up to 16 streams, a live chart, retransmits, packet loss and jitter. No iperf3 program needed.
- **Internet speed test.** Latency, jitter, download and upload against Cloudflare, or a download from your own address. It says what the service sees and how much data it can use before it starts, keeps to your data limit and warns on a metered connection.
- **Network tools without unlocking.** Ping, DNS, whois, scans and the rest work from the unlock screen too. Your profile stays locked and nothing you type is saved.
- **Run tools from a server.** Run the network tools from this device or from any SSH host.
- **Ask several DNS servers at once.** Large sites give each resolver other addresses. See all the answers side by side.
- **Maker and model of devices.** From what a device announces, and from a maker list you can download. No hardware address leaves your device.
- **Domain report.** DNS, mail records, blacklists, the web certificate and the registration expiry of a domain in one place.
- **TLS check.** See the certificate chain of a server, whether the name matches and the chain is trusted, and which TLS versions it accepts, also for mail and FTP servers that switch to TLS with STARTTLS.
- **MTU finder.** Find the largest packet that gets to a host without being split, from this device.
- **Packet capture.** Capture network traffic on an SSH server with tcpdump, live or saved as a .pcap file, and let the app install tcpdump there. On a computer you can also capture on the device itself, with the capture program of its system.
- **Syslog receiver.** Receive, search and save messages from routers, switches and servers while the receiver is running.
- **Neighbours and network map.** See which device and port each link goes to (LLDP, CDP, MikroTik), as a list or a map.
- **File server for firmware.** A temporary TFTP and HTTP server on your device, for example for firmware. It has no password, so anyone on the network can download the offered files while it runs.
- **IP address book.** Keep your networks, VLANs and used addresses, find the next free address and export to CSV.

</details>

<details>
<summary><strong>HTTP and everyday tools</strong> (9)</summary>

- **Everyday tools.** A page of its own with tabs and a search: random passwords, UUIDs and keys (hex, base64, WireGuard); Base64, URL, hex and JSON converters; comparing two texts and testing a regular expression; QR codes; Unix time, number bases and IP addresses; hashes and checksum comparison, HMAC, a JWT checker, a certificate reader, and explainers for chmod and cron. It also opens before you unlock.
- **HTTP requests.** Build, save and send requests from your device or through one of your servers, with collections, variables, history, cURL paste and copy, and import and export of collections (format 2.1).
- **Webhook receiver.** A temporary address that shows the requests sent to it, on your device, your network or through an SSH server. It speaks plain HTTP, so anyone who knows the address can send to it.
- **Random passwords, keys and IDs.** Passwords, UUIDs, hex and base64 keys, WireGuard keys, ports and MAC addresses, made on your device and not saved.
- **Encode and decode.** Base64 (also of files), URL, hex and JSON, in both directions.
- **Compare texts and test expressions.** See the lines that differ between two texts, copy them as a unified diff, and try a regular expression on your own text.
- **QR codes.** Turn a text, a link or a Wi-Fi network into a QR code.
- **Cron, chmod, time and numbers.** A cron line as a sentence with its next runs, file modes, Unix time, number bases and IP addresses.
- **Hashes, JWT and certificates.** Hashes of texts and files, checksum comparison, HMAC, reading and checking a JWT, and reading a certificate.

</details>

<details>
<summary><strong>Snippets and notes</strong> (6)</summary>

- **Startup snippet.** Run a snippet automatically when a host connects.
- **Snippets.** Organised in packages, pasted or run, run on many hosts, or run at startup.
- **Host notes runbook.** Markdown notes per host. Code blocks have Copy and Run in terminal buttons.
- **Notes.** Keep your own notes in folders, as Markdown or plain text, and link them to servers and groups. They sync like the rest of your vault.
- **Note folders in a tree.** Every folder and note has its own menu; folders nest, notes and folders can be dragged onto a folder, and closed folders stay closed on the device.
- **Snippet templates.** Write {{name}} in a snippet and Shellbridge asks for the value before it runs, pastes or copies it.

</details>

<details>
<summary><strong>AI assistant</strong> (6)</summary>

- **AI assistant panel.** Ask questions about a terminal, or switch to Agent mode and let it run commands that you approve one by one.
- **Approval for every command.** Run, edit then run, skip or stop. Auto-run is a per-tab switch and off by default.
- **Dockable panel.** Put the assistant on the right, left or bottom of the tab.
- **Step limit.** A cap on how many steps one agent run can take.
- **Your provider.** Anthropic, an OpenAI-compatible endpoint (a local one such as Ollama works over loopback) or the Claude Code CLI. Off until you configure it.
- **Outside AI programs (MCP).** Let Claude Code and other AI programs on your computer list the servers you allow and run commands on them, and, if you switch it on, read your uptime checks, notes, snippets, databases or IP networks. Off by default, one token per program, items of team vaults are never included, and they never see a password or key.

</details>

### Security and team

<details>
<summary><strong>Security</strong> (11)</summary>

- **End-to-end encrypted vaults.** Argon2id, HKDF, XChaCha20-Poly1305 and X25519. Everything is encrypted before it leaves your device.
- **Vaults you can copy and move.** Personal, local and team vaults, with copy or move of hosts, snippets and keys between them.
- **Host key verification.** Known hosts with a warning when a host key or its type changes.
- **Master password and auto-lock.** Change your master password, and lock the app automatically after a time you choose.
- **Encrypted export and import.** Export your data to a passphrase-protected file and import it, with or without keychain items.
- **Plain warnings about recovery.** The first-run and unlock screens explain how your data is protected and that a forgotten password cannot be recovered.
- **Authenticator code at unlock.** Optional: after the master password, ask for a code from an authenticator app each time a profile is unlocked on this device. It works offline, has ten one-time recovery codes and is separate from the sync account. It is a lock in the app, not extra encryption.
- **Fingerprint unlock (Android only).** Unlock with a fingerprint on Android 11 and newer. Optional; the master password always works and is never stored.
- **Two-step first-run screen.** The first step asks whether to create a profile or use an existing account; the second asks for the master password.
- **Post-quantum protection of vault keys.** Post-quantum protection for your vault keys: ML-KEM-768 together with X25519. It starts by itself with the first sync after the update. Vault contents stay encrypted as before.
- **Change vault keys.** In Settings, Account, give your synced vaults and the team vaults you manage new keys, with all their items encrypted again. Data somebody copied from the server before can still be read with the old keys.

</details>

<details>
<summary><strong>Keys and passwords</strong> (7)</summary>

- **Keys and certificates.** Generate or import Ed25519, ECDSA and RSA keys, use OpenSSH user certificates, and export a key to a host's authorized_keys.
- **Short-lived certificates from Vault, OpenBao and step-ca.** An identity can name a certificate authority. At every login the app asks it for a short-lived SSH certificate for a key made on the spot. The key stays in memory, and the token or password is never stored.
- **Identities.** Save a username with a password or key once and reuse it on many hosts, for a database, a virtual machine's SSH, the AWS import and sudo in Fleet. Deleting one tells you what still uses it.
- **SSH agent and Pageant.** Authenticate through your running ssh-agent or, on Windows, Pageant.
- **Password managers.** Fetch host passwords from Bitwarden, KeePassXC or 1Password when you connect.
- **TOTP auto-answer.** Store a TOTP secret on a host, group or identity and Shellbridge answers one-time-code prompts.
- **Tokens in the Keychain.** Telegram, Discord, Slack, ntfy and AI provider tokens in one encrypted place. Alert targets and the assistant pick one.

</details>

<details>
<summary><strong>Teams and sync</strong> (10)</summary>

- **Sync server.** An optional server that connects your devices and your team. It stores only ciphertext. Not publicly available yet.
- **Sync server on PostgreSQL.** The sync server keeps its data in SQLite by default, or in PostgreSQL if you already run it. A copy command moves an existing SQLite database over in one transaction. MySQL is not supported.
- **Sync keys and identities toggle.** Choose whether keychain items are synced at all.
- **Switch sync servers safely.** Moving to a new server detaches team vaults instead of deleting them.
- **Require sync at app start.** A team vault can be locked until the device has synced, so removed members cannot work offline.
- **Teams and shared vaults.** Teams with Owner, Admin, Editor and Viewer roles, and vaults each team can use.
- **Key pinning and rotation.** Members' keys are pinned on first use, a changed key is refused, and a vault key is rotated when someone loses access.
- **Approval for shared items.** Startup snippets and trigger text from a team vault run only after you approve them, and so do shared RDP drive redirections.
- **Two-step sign-in for the sync account.** A new device can be asked for an authenticator app code or a one-time recovery code after the password. Devices that are already signed in are never asked.
- **Approve a sign-in on your phone.** Send the request to your phone, type the number the computer shows and confirm with your fingerprint. A typed code always works too.

</details>

### Your devices

<details>
<summary><strong>On your computer</strong> (7)</summary>

- **Command palette.** One search box for hosts, tabs, snippets, sections and settings.
- **Customisable shortcuts.** See and change the keyboard shortcuts used across the app.
- **System notifications.** Alerts, finished transfers and triggers can show a system notification while the app is in the background. Text is generic while the app is locked.
- **Fast start.** On Windows and Linux the app is built ahead of time, so it starts faster and uses less memory.
- **Installers for the desktop app.** A Windows setup (per user, no administrator rights, silent install possible), .deb and .rpm packages, install scripts that need one command (PowerShell on Windows, a shell without root on Linux and macOS), and a macOS disk image. On Linux also from our own signed repository for apt, dnf and zypper. Uninstalling never removes your profile. The packages are not code-signed. The install scripts can install a version that you name.
- **Keep running next to the clock.** Closing the window can hide the app instead, so sessions and checks go on. It can also start with the system. Desktop only, off by default.
- **Tell me about new versions.** Off until you say yes, in Settings, About. It asks GitHub for the latest version number once a day and downloads nothing.

</details>

<details>
<summary><strong>Android app</strong> (12)</summary>

- **Alerts in the background.** Keep watching in the background keeps uptime checks and the sync connection running while the app is not in front, so alerts arrive as phone notifications. It shows a permanent notification. When the app locks, the sync connection stops; uptime checks that need no saved password can go on.
- **Android app.** The same app on your phone: terminal, SFTP, Monitor, Fleet, network tools and your synced vault.
- **Touch terminal.** Drag to scroll, long-press for select, copy and paste, and the keyboard opens only on a tap.
- **Extra keys bar.** Esc, Tab, Ctrl, Alt and arrow keys above the phone keyboard.
- **Swipe gestures.** Give one-finger and two-finger swipes an action: the next tab, the next tmux or screen window, or keys of your own.
- **Pinch and volume keys for font size.** Pinch the terminal, or turn on the volume keys, to change the font size.
- **Home-screen host shortcuts.** Pin a host to the Android home screen and open it directly.
- **Built for small screens.** Compact layouts, in-view dialogs and the phone back button closes what is open.
- **Phone storage and files.** Browse the phone's storage in the file manager.
- **Keep-alive for long sessions.** Long-lived connections hold a keep-alive lease.
- **Ping on Android.** Ping and traceroute work without root.
- **Fingerprint unlock.** Android only, optional, on Android 11 and newer. The master password always works.

</details>

## Security in short

- Your master password goes through Argon2id and is split with HKDF into an `AuthKey` (sent to the server) and a `MasterKey` that never leaves your device.
- Vault records are encrypted on your device with XChaCha20-Poly1305. Team vault keys are shared with X25519 and an authenticated seal envelope, and members' public keys are pinned on first use.
- Post-quantum protection for your vault keys: ML-KEM-768 together with X25519.
- The sync server is zero-knowledge: it sees ciphertext and opaque key envelopes only.
- There is no password recovery. If you forget the master password, the data cannot be decrypted.
- The apps only connect to a sync server over HTTPS (plain HTTP is accepted for localhost only).

The full threat model and a list of known gaps is on the [Security page](https://shellbridge.site/features/security.html).

## Sync server

Sync is optional: without it, vaults are encrypted files on your disk and work offline. The sync server adds the same vault on all your devices, teams and session sharing. It is not publicly available yet; it is planned as a licence to run yourself or as an account on our server. To sync, Shellbridge 0.9.0 needs sync server 0.6.0. See [What the sync server adds](https://shellbridge.site/features/sync-server.html).

## MCP server for AI programs

The desktop app (Windows, macOS, Linux) has a local [MCP](https://modelcontextprotocol.io/) server built in. An AI program on the same computer, such as Claude Code, can work on the servers you allow, and never receives their passwords, keys or addresses.

| Tool | What it does |
|---|---|
| `list_hosts` | Lists the servers this program may use: label, group, tags and operating system. |
| `host_status` | Uptime, load, memory and disk use of one server. Read-only. |
| `run_command` | Runs one shell command on one server, after your approval where the approval level asks for it. |

There are also read-only tools for uptime checks, notes, snippets, databases and IP networks. Each is off until you switch it on, and items of team vaults are never included.

To set it up:

1. In Shellbridge, open Settings > Outside AI programs (MCP) and switch it on. It is off by default.
2. Under "Add a program", type a name and choose Add. Copy the token: it is shown only once.
3. Choose the hosts or groups that this program may use. At first it may use none.
4. Connect the program. Shellbridge shows the command and the JSON with your token filled in:

```
claude mcp add --transport http shellbridge http://127.0.0.1:47821/mcp --header "Authorization: Bearer <token>"
```

```json
{
  "mcpServers": {
    "shellbridge": {
      "type": "http",
      "url": "http://127.0.0.1:47821/mcp",
      "headers": { "Authorization": "Bearer <token>" }
    }
  }
}
```

How it stays under your control:

- It listens on 127.0.0.1 only, and works only while Shellbridge is open and unlocked.
- Every program has its own token, its own list of hosts and its own approval level: ask every time, ask unless the command only reads (the default), or never ask. "Never ask" does not apply to hosts of team vaults.
- When Shellbridge asks, you see the command and the reason the program gave, and can run, edit or refuse it. The page lists recent activity, and one button stops all access.
- The output of a command goes to the AI program, so allow only servers whose output it may see.

## Server agent

An agent is a small program on a Linux server (systemd, x64 or arm64) that dials out to the sync server, so you can reach the server with no open port on it. It needs sync server 0.6.0 or newer. In the app, open Agents and choose Install agent, or run this on the server and enter the enrolment code from the app when asked (the code is valid for one hour and works once):

```
curl -fsSL https://github.com/nRafinia/Shellbridge.Release/releases/latest/download/install-agent.sh | sudo sh
```

The sync server only relays encrypted bytes. This version relays connections and runs no commands. Details: [Server agents](https://shellbridge.site/features/agents.html#agents).

## Licence

Shellbridge is free to use, at home and at work, on as many of your devices as you like. It is not open source: you may not sell it, change it or publish copies of it. The full text is on the [Terms page](https://shellbridge.site/terms/).

## Feedback and issues

Found a bug or missing something? Open an issue in [this repository's Issues](https://github.com/nRafinia/Shellbridge.Release/issues).
