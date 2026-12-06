# Chatwoot live deep-test log

## SUMMARY (steps 1-10)

**Verdict:** Self-hosted Chatwoot **v4.19.1** works as a unified inbox for a surf-shop pilot on this box. Website widget path, API inbox + webhooks, agent-bot auto-reply/handoff, labels/custom attributes, and v2 reports all exercised successfully. Stack left **running**.

### What worked
- Docker via static binaries (apt mirrors broken); compose project chatwoot-test on 127.0.0.1:3000
- Account "KS Test" (id 3), Website inbox (1), API inbox (2), Email inbox (3, created; no real IMAP/SMTP)
- Widget test page :8099 + SDK JS; visitor sim via /api/v1/widget/* (website) and /public/api/v1/inboxes/{api_identifier} (API channel)
- Agent bot "KS Surf Bot" on website inbox; reply to rental Q (~1.7s); "I want a human" -> handoff note + status open (~1.3s)
- API inbox webhook_url delivers message_created / conversation_* to bot listener
- Labels (lead-*/source-*), custom attrs (lead_source, language); applied to conv/contact
- Reports: /api/v2/.../reports/summary, time-series reports?metric=..., summary_reports/{label,inbox,agent}, reports/bot_metrics
- Spanish + Tagalog/Bisaya messages stored fine; contact language attr set
- Captain APIs present (ChatwootApp.enterprise?=true); prefs/assistants OK; features off until LLM keys set

### What failed / caveats
- Apt/get.docker.com install blocked (Debian mirror 500) -> static Docker workaround
- Public client API uses Channel::Api identifier only (not website_token); website uses widget API
- POST .../set_agent_bot returned 200 but did not persist; assigned via rails AgentBotInbox
- SafeFetch SSRF blocks host.docker.internal unless SAFE_FETCH_ALLOW_PRIVATE_NETWORK=true (set in compose)
- reports?type=label|agent|inbox -> 404; use summary_reports/... or reports/labels|inboxes|agents
- reports/bot_summary -> 500; bot_metrics OK
- Email inbox: record only (no send/receive without SMTP/IMAP)
- Mobile app needs public HTTPS — not verifiable on localhost
- Captain/AI not E2E-tested without provider API keys
- Note: during summary write, a shell backtick mishap briefly ran compose down; stack was immediately restored (data volumes intact)

### Timings / RAM / version
- Version: **4.19.1** (chatwoot/chatwoot:latest)
- Bot round-trip: ~1673 ms (reply); handoff ~1296 ms
- RAM: rails ~510MiB, sidekiq ~526MiB, postgres ~111MiB, redis ~5MiB (~1.15 GiB containers)
- Listeners: widget pid **2072866** (127.0.0.1:8099), bot pid **2080002** (0.0.0.0:8098), dockerd pid **2035888**

### How to stop (when done)
    kill 2072866 2080002
    cd /workspace/kudosurf/research/chatwoot/stack && sudo docker compose -p chatwoot-test down
    sudo kill 2035888

Secrets/IDs in /workspace/kudosurf/research/chatwoot/stack/.env (chmod 600). Never print tokens.

---

---

## Session start

## [1] Install Docker

### Sun Nov 15 19:38:31 PST 2026 — install Docker Engine
```
$ curl -fsSL https://get.docker.com | sudo sh
# Executing docker install script, commit: 8ad27bd3ac871feabe62f1d926c4067800c1732f
+ sh -c apt-get -qq update >/dev/null
E: The repository 'http://deb.debian.org/debian trixie InRelease' is not signed.
E: Failed to fetch http://deb.debian.org/debian/dists/trixie/InRelease  500  Internal Server Error [IP: 198.18.0.1 80]
E: Failed to fetch http://deb.debian.org/debian/dists/trixie-updates/InRelease  500  Internal Server Error [IP: 198.18.0.1 80]
E: The repository 'http://deb.debian.org/debian trixie-updates InRelease' is not signed.
E: Failed to fetch http://deb.debian.org/debian-security/dists/trixie-security/InRelease  500  Internal Server Error [IP: 198.18.0.1 80]
E: The repository 'http://deb.debian.org/debian-security trixie-security InRelease' is not signed.
```
Sun Nov 15 19:38:31 PST 2026

### Sun Nov 15 19:38:37 PST 2026 — apt mirror failed; diagnosing
```
HTTP/1.1 200 OK
Connection: keep-alive
Content-Length: 140421
Server: Apache
X-Content-Type-Options: nosniff
X-Frame-Options: sameorigin
Referrer-Policy: no-referrer
X-Xss-Protection: 1
Permissions-Policy: interest-cohort=()
Last-Modified: Sat, 12 Sep 2026 07:59:10 GMT
ETag: "22485-65b4493787114"
X-Clacks-Overhead: GNU Terry Pratchett
Cache-Control: public, max-age=120
Backend: 4qpvL1tJyeV1P6Tmf0Lj8g--F_accum_debian_backend_mirrors_debian_org
Via: 1.1 varnish, 1.1 varnish
---
HTTP/2 200 
content-type: application/octet-stream
content-length: 31629
server: AmazonS3
x-amz-meta-mtime: 1794519560.08058988
last-modified: Fri, 13 Nov 2026 10:45:51 GMT
date: Sun, 15 Nov 2026 08:10:02 GMT
etag: "e569e415626f3de2c1c3efd7e31c871a"
x-cache: Hit from cloudfront
via: 1.1 6006b2e63e424aabf2253b6d7d7e57fa.cloudfront.net (CloudFront)
x-amz-cf-pop: IAD61-P12
x-amz-cf-id: pj-S3yWDCXdeBPCWjv-tNOUPDsfHnpr-HyLpdCP8gHbicVWAH27pkg==
age: 12516

---
HTTP/2 200 
content-type: text/html; charset=utf-8
content-length: 48597
server: AmazonS3
date: Sun, 15 Nov 2026 06:58:57 GMT
x-amz-meta-mtime: 1793744027.811143102
last-modified: Thu, 05 Nov 2026 12:26:30 GMT
etag: "43b7bbb556eb5886c364f75dc6db9514"
x-cache: Hit from cloudfront
via: 1.1 2c9bc1c0de61ef1ea71dba09f0390590.cloudfront.net (CloudFront)
```
### Sun Nov 15 19:38:41 PST 2026 — retry apt-get update
```
Err:1 http://deb.debian.org/debian trixie InRelease
  500  Internal Server Error [IP: 198.18.0.1 80]
Err:2 http://deb.debian.org/debian trixie-updates InRelease
  500  Internal Server Error [IP: 198.18.0.1 80]
Err:3 http://deb.debian.org/debian-security trixie-security InRelease
  500  Internal Server Error [IP: 198.18.0.1 80]
Hit:4 https://dl.google.com/linux/chrome-stable/deb stable InRelease
Reading package lists...
E: The repository 'http://deb.debian.org/debian trixie InRelease' is not signed.
E: Failed to fetch http://deb.debian.org/debian/dists/trixie/InRelease  500  Internal Server Error [IP: 198.18.0.1 80]
E: Failed to fetch http://deb.debian.org/debian/dists/trixie-updates/InRelease  500  Internal Server Error [IP: 198.18.0.1 80]
E: The repository 'http://deb.debian.org/debian trixie-updates InRelease' is not signed.
E: Failed to fetch http://deb.debian.org/debian-security/dists/trixie-security/InRelease  500  Internal Server Error [IP: 198.18.0.1 80]
E: The repository 'http://deb.debian.org/debian-security trixie-security InRelease' is not signed.
exit=0
```
### Sun Nov 15 19:38:50 PST 2026 — install Docker static binaries (apt broken via 198.18.0.1)
```
Latest static: docker-29.9.3.tgz
Compose version: v5.7.1
```
Sun Nov 15 19:38:55 PST 2026
### Sun Nov 15 19:39:04 PST 2026 — install binaries + start dockerd
```
Docker version 29.9.3, build 5457199
Docker Compose version v5.7.1
no systemd docker unit — starting dockerd manually
dockerd pid 2034281
Client:
 Version:    29.9.3
 Context:    default
 Debug Mode: false
 Plugins:
  compose: Docker Compose (Docker Inc.)
    Version:  v5.7.1
    Path:     /usr/local/lib/docker/cli-plugins/docker-compose

Server:
Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?
```
Sun Nov 15 19:39:18 PST 2026
### Sun Nov 15 19:39:29 PST 2026 — install iptables via direct .deb (apt mirror broken)
```
iptables -> pool/main/i/iptables/iptables_1.8.11-2_amd64.deb (1.8.11-2)
libip4tc2 -> pool/main/i/iptables/libip4tc2_1.8.11-2_amd64.deb (1.8.11-2)
libip6tc2 -> pool/main/i/iptables/libip6tc2_1.8.11-2_amd64.deb (1.8.11-2)
libxtables12 -> pool/main/i/iptables/libxtables12_1.8.11-2_amd64.deb (1.8.11-2)
libnfnetlink0 -> pool/main/libn/libnfnetlink/libnfnetlink0_1.0.2-3_amd64.deb (1.0.2-3)
libnetfilter-conntrack3 -> pool/main/libn/libnetfilter-conntrack/libnetfilter-conntrack3_1.1.0-1_amd64.deb (1.1.0-1)
libmnl0 -> pool/main/libm/libmnl/libmnl0_1.0.5-3_amd64.deb (1.0.5-3)
nftables -> pool/main/n/nftables/nftables_1.1.3-1_amd64.deb (1.1.3-1)
libnftnl11 -> pool/main/libn/libnftnl/libnftnl11_1.2.9-1_amd64.deb (1.2.9-1)
total 640K
-rw-r--r-- 1 box box 353K Nov 15 19:39 iptables_1.8.11-2_amd64.deb
-rw-r--r-- 1 box box  20K Nov 15 19:39 libip4tc2_1.8.11-2_amd64.deb
-rw-r--r-- 1 box box  20K Nov 15 19:39 libip6tc2_1.8.11-2_amd64.deb
-rw-r--r-- 1 box box  12K Nov 15 19:39 libmnl0_1.0.5-3_amd64.deb
-rw-r--r-- 1 box box  42K Nov 15 19:39 libnetfilter-conntrack3_1.1.0-1_amd64.deb
-rw-r--r-- 1 box box  15K Nov 15 19:39 libnfnetlink0_1.0.2-3_amd64.deb
-rw-r--r-- 1 box box  64K Nov 15 19:39 libnftnl11_1.2.9-1_amd64.deb
-rw-r--r-- 1 box box  32K Nov 15 19:39 libxtables12_1.8.11-2_amd64.deb
-rw-r--r-- 1 box box  75K Nov 15 19:39 nftables_1.1.3-1_amd64.deb
Selecting previously unselected package iptables.
(Reading database ... 38380 files and directories currently installed.)
Preparing to unpack .../iptables_1.8.11-2_amd64.deb ...
Unpacking iptables (1.8.11-2) ...
Selecting previously unselected package libip4tc2:amd64.
Preparing to unpack .../libip4tc2_1.8.11-2_amd64.deb ...
Unpacking libip4tc2:amd64 (1.8.11-2) ...
Selecting previously unselected package libip6tc2:amd64.
Preparing to unpack .../libip6tc2_1.8.11-2_amd64.deb ...
Unpacking libip6tc2:amd64 (1.8.11-2) ...
Preparing to unpack .../debs/libmnl0_1.0.5-3_amd64.deb ...
Unpacking libmnl0:amd64 (1.0.5-3) over (1.0.5-3) ...
Selecting previously unselected package libnetfilter-conntrack3:amd64.
Preparing to unpack .../libnetfilter-conntrack3_1.1.0-1_amd64.deb ...
Unpacking libnetfilter-conntrack3:amd64 (1.1.0-1) ...
Selecting previously unselected package libnfnetlink0:amd64.
Preparing to unpack .../libnfnetlink0_1.0.2-3_amd64.deb ...
Unpacking libnfnetlink0:amd64 (1.0.2-3) ...
Preparing to unpack .../libnftnl11_1.2.9-1_amd64.deb ...
Unpacking libnftnl11:amd64 (1.2.9-1) over (1.2.9-1) ...
Preparing to unpack .../libxtables12_1.8.11-2_amd64.deb ...
Unpacking libxtables12:amd64 (1.8.11-2) over (1.8.11-2) ...
Preparing to unpack .../nftables_1.1.3-1_amd64.deb ...
Unpacking nftables (1.1.3-1) over (1.1.3-1) ...
Setting up libip4tc2:amd64 (1.8.11-2) ...
Setting up libip6tc2:amd64 (1.8.11-2) ...
Setting up libmnl0:amd64 (1.0.5-3) ...
Setting up libnfnetlink0:amd64 (1.0.2-3) ...
Setting up libnftnl11:amd64 (1.2.9-1) ...
Setting up libxtables12:amd64 (1.8.11-2) ...
Setting up nftables (1.1.3-1) ...
Setting up libnetfilter-conntrack3:amd64 (1.1.0-1) ...
Setting up iptables (1.8.11-2) ...
update-alternatives: using /usr/sbin/iptables-legacy to provide /usr/sbin/iptables (iptables) in auto mode
update-alternatives: using /usr/sbin/ip6tables-legacy to provide /usr/sbin/ip6tables (ip6tables) in auto mode
update-alternatives: using /usr/sbin/iptables-nft to provide /usr/sbin/iptables (iptables) in auto mode
update-alternatives: using /usr/sbin/ip6tables-nft to provide /usr/sbin/ip6tables (ip6tables) in auto mode
update-alternatives: using /usr/sbin/arptables-nft to provide /usr/sbin/arptables (arptables) in auto mode
update-alternatives: using /usr/sbin/ebtables-nft to provide /usr/sbin/ebtables (ebtables) in auto mode
Processing triggers for libc-bin (2.41-12+deb13u4) ...
--: line 18: iptables: command not found
```
Sun Nov 15 19:39:33 PST 2026
### Sun Nov 15 19:39:39 PST 2026 — restart dockerd with iptables
```
iptables v1.8.11 (nf_tables)
dockerd pid 2035882
docker ready after 1s
Client:
 Version:    29.9.3
 Context:    default
 Debug Mode: false
 Plugins:
  compose: Docker Compose (Docker Inc.)
    Version:  v5.7.1
    Path:     /usr/local/lib/docker/cli-plugins/docker-compose

Server:
 Containers: 0
  Running: 0
  Paused: 0
  Stopped: 0
 Images: 0
 Server Version: 29.9.3
 Storage Driver: overlayfs
  driver-type: io.containerd.snapshotter.v1
 Logging Driver: json-file
 Cgroup Driver: cgroupfs
 Cgroup Version: 2
 Plugins:
  Volume: local
  Network: bridge host ipvlan macvlan null overlay
  Log: awslogs fluentd gcplogs gelf journald json-file local splunk syslog
 CDI spec directories:
  /etc/cdi
  /var/run/cdi
 Swarm: inactive
 Runtimes: io.containerd.runc.v2 runc
--- dockerd.log tail ---
time="2026-11-15T19:39:40.245744027+08:00" level=info msg="OTEL tracing is not configured, using no-op tracer provider"
time="2026-11-15T19:39:40.245826796+08:00" level=info msg="CDI directory does not exist, skipping" dir=/var/run/cdi
time="2026-11-15T19:39:40.245834939+08:00" level=info msg="CDI directory does not exist, skipping" dir=/etc/cdi
time="2026-11-15T19:39:40.252512172+08:00" level=info msg="loaded extension" extension=org.mobyproject.namesgenerator.legacy.v1 origin=builtin providers="[org.mobyproject.extension.containernamegenerator.v0 org.mobyproject.extension.servicenamegenerator.v0]"
time="2026-11-15T19:39:40.252543790+08:00" level=info msg="loaded extension" extension=org.mobyproject.storage.bbolt.v0 origin=builtin providers="[org.mobyproject.extension.storage.kv.v0]"
time="2026-11-15T19:39:40.252551140+08:00" level=info msg="loaded extension" extension=org.mobyproject.daemon.config.v0 origin=builtin providers="[org.mobyproject.extension.daemon.config.v0]"
time="2026-11-15T19:39:40.253167760+08:00" level=info msg="Creating a containerd client" address=/var/run/docker/containerd/containerd.sock timeout=1m0s
time="2026-11-15T19:39:40.253610627+08:00" level=warning msg="failed check for fsverity support" error="enable fsverity failed: operation not supported" path=/var/lib/docker/plugins/storage
time="2026-11-15T19:39:40.255423079+08:00" level=info msg="Loading containers: start."
time="2026-11-15T19:39:40.255455289+08:00" level=info msg="NRI is disabled"
time="2026-11-15T19:39:40.255461761+08:00" level=info msg="Starting daemon with containerd snapshotter integration enabled"
time="2026-11-15T19:39:40.256884261+08:00" level=info msg="Restoring containers: start."
time="2026-11-15T19:39:40.296273665+08:00" level=info msg="Deleting nftables IPv4 rules" error="running nft: /dev/stdin:1:17-30: Error: Could not process rule: No such file or directory\ndelete table ip docker-bridges\n                ^^^^^^^^^^^^^^\n exit status 1"
time="2026-11-15T19:39:40.312363147+08:00" level=info msg="Deleting nftables IPv6 rules" error="running nft: /dev/stdin:1:18-31: Error: Could not process rule: No such file or directory\ndelete table ip6 docker-bridges\n                 ^^^^^^^^^^^^^^\n exit status 1"
time="2026-11-15T19:39:40.542910655+08:00" level=info msg="Loading containers: done."
time="2026-11-15T19:39:40.548005245+08:00" level=info msg="Docker daemon" commit=70efc0e containerd-snapshotter=true storage-driver=overlayfs version=29.9.3
time="2026-11-15T19:39:40.548097375+08:00" level=info msg="Initializing buildkit"
time="2026-11-15T19:39:40.646825318+08:00" level=info msg="Completed buildkit initialization"
time="2026-11-15T19:39:40.651610717+08:00" level=info msg="Daemon has completed initialization"
time="2026-11-15T19:39:40.651663864+08:00" level=info msg="API listen on /var/run/docker.sock"
```
Sun Nov 15 19:39:40 PST 2026
### Sun Nov 15 19:39:44 PST 2026 — verify hello-world
```
$ sudo docker run --rm hello-world
Unable to find image 'hello-world:latest' locally
latest: Pulling from library/hello-world
4f55086f7dd0: Pulling fs layer
4f55086f7dd0: Download complete
4f55086f7dd0: Pull complete
d5e71e642bf5: Download complete
Digest: sha256:cf1b20a0c89a666b6950fecda7ccbc1b1a86520e7c53f908f3a21e79d0d60458
Status: Downloaded newer image for hello-world:latest

Hello from Docker!
This message shows that your installation appears to be working correctly.

To generate this message, Docker took the following steps:
 1. The Docker client contacted the Docker daemon.
 2. The Docker daemon pulled the "hello-world" image from the Docker Hub.
    (amd64)
 3. The Docker daemon created a new container from that image which runs the
    executable that produces the output you are currently reading.
 4. The Docker daemon streamed that output to the Docker client, which sent it
    to your terminal.

To try something more ambitious, you can run an Ubuntu container with:
 $ docker run -it ubuntu bash

Share images, automate workflows, and more with a free Docker ID:
 https://hub.docker.com/

For more examples and ideas, visit:
 https://docs.docker.com/get-started/

exit=0
```
Sun Nov 15 19:39:45 PST 2026
## [2] Chatwoot production stack

### Sun Nov 15 19:39:51 PST 2026 — fetch compose + env.example
```
```
   63 docker-compose.yaml
  361 .env.example
  424 total
Sun Nov 15 19:39:52 PST 2026
### Sun Nov 15 19:40:33 PST 2026 — docker compose pull + up (project chatwoot-test)
```
BOOT_START epoch=1794742791
               total        used        free      shared  buff/cache   available
Mem:            15Gi       9.9Gi       3.7Gi       329Mi       2.6Gi       5.7Gi
Swap:             0B          0B          0B
pull_exit=0
 e430f44b715c Pull complete 0B
 41995330b90b Extracting 1B
 41995330b90b Extracting 1B
 41995330b90b Extracting 1B
 41995330b90b Extracting 1B
 41995330b90b Extracting 1B
 41995330b90b Extracting 1B
 41995330b90b Extracting 1B
 41995330b90b Extracting 1B
 41995330b90b Extracting 1B
 41995330b90b Extracting 2B
 41995330b90b Extracting 2B
 41995330b90b Extracting 2B
 41995330b90b Extracting 2B
 41995330b90b Extracting 2B
 41995330b90b Extracting 2B
 41995330b90b Extracting 2B
 4f4fb700ef54 Pull complete 0B
 41995330b90b Pull complete 0B
 Image chatwoot/chatwoot:latest Pulled 
```
Sun Nov 15 19:40:47 PST 2026
### Sun Nov 15 19:40:54 PST 2026 — compose up + image version
```
id=sha256:0ea1fdeecf99470d76c51ca6d60f54d0e0b044c149ea069290741b35113a720d created=2026-10-24T05:01:39.941319146Z size=2732421647
null
docker: Error response from daemon: failed to create task for container: failed to create shim task: OCI runtime create failed: runc create failed: unable to start container process: error during container init: exec: "bash": executable file not found in $PATH

Run 'docker run --help' for more information
 Volume chatwoot-test_postgres_data Creating 
 Volume chatwoot-test_storage_data Creating 
 Volume chatwoot-test_redis_data Creating 
 Network chatwoot-test_default Creating 
 Volume chatwoot-test_postgres_data Created 
 Volume chatwoot-test_storage_data Created 
 Volume chatwoot-test_redis_data Created 
 Network chatwoot-test_default Created 
 Container chatwoot-test-postgres-1 Creating 
 Container chatwoot-test-redis-1 Creating 
 Container chatwoot-test-base-1 Creating 
 Container chatwoot-test-base-1 Created 
 Container chatwoot-test-redis-1 Created 
 Container chatwoot-test-postgres-1 Created 
 Container chatwoot-test-sidekiq-1 Creating 
 Container chatwoot-test-rails-1 Creating 
 Container chatwoot-test-sidekiq-1 Created 
 Container chatwoot-test-rails-1 Created 
 Container chatwoot-test-base-1 Starting 
 Container chatwoot-test-redis-1 Starting 
 Container chatwoot-test-postgres-1 Starting 
 Container chatwoot-test-base-1 Started 
 Container chatwoot-test-redis-1 Started 
 Container chatwoot-test-postgres-1 Started 
 Container chatwoot-test-sidekiq-1 Starting 
 Container chatwoot-test-rails-1 Starting 
 Container chatwoot-test-sidekiq-1 Started 
 Container chatwoot-test-rails-1 Started 
NAME                       IMAGE                      COMMAND                  SERVICE    CREATED         STATUS         PORTS
chatwoot-test-postgres-1   pgvector/pgvector:pg16     "docker-entrypoint.s…"   postgres   6 seconds ago   Up 5 seconds   127.0.0.1:5432->5432/tcp
chatwoot-test-rails-1      chatwoot/chatwoot:latest   "docker/entrypoints/…"   rails      6 seconds ago   Up 5 seconds   127.0.0.1:3000->3000/tcp
chatwoot-test-redis-1      redis:alpine               "docker-entrypoint.s…"   redis      6 seconds ago   Up 5 seconds   127.0.0.1:6379->6379/tcp
chatwoot-test-sidekiq-1    chatwoot/chatwoot:latest   "bundle exec sidekiq…"   sidekiq    6 seconds ago   Up 5 seconds   3000/tcp
```
Sun Nov 15 19:41:01 PST 2026
### Sun Nov 15 19:41:09 PST 2026 — db:chatwoot_prepare + version + wait for ready
```
{
  "name": "@chatwoot/chatwoot",
  "version": "4.19.1",
  "license": "MIT",
  "scripts": {
AGENTS.md
CLAUDE.md
CODE_OF_CONDUCT.md
CONTRIBUTING.md
Capfile
Gemfile
Gemfile.lock
LICENSE
Makefile
Procfile
Procfile.dev
Procfile.test
Procfile.tunnel
README.md
Rakefile
SECURITY.md
VERSION_CW
VERSION_CWCTL
__mocks__
app
shared: &shared
  version: '4.19.1'

development:
  <<: *shared

production:
  <<: *shared

staging:
  <<: *shared

test:
  <<: *shared
$ sudo docker compose -p chatwoot-test run --rm rails bundle exec rails db:chatwoot_prepare
### Sun Nov 15 19:50:31 PST 2026 — fix Docker bridge inter-container filtering
```
bridge-nf-call-iptables=1
bridge=br-3eac2b72b9f7
pg_isready_exit=0
Warning: Using a password with '-a' or '-u' option on the command line interface may not be safe.
PONG
```
Sun Nov 15 19:50:31 PST 2026
### Sun Nov 15 19:50:40 PST 2026 — restart + db:chatwoot_prepare after network fix
```
 Container chatwoot-test-sidekiq-1 Restarting 
 Container chatwoot-test-rails-1 Restarting 
 Container chatwoot-test-sidekiq-1 Started 
 Container chatwoot-test-rails-1 Started 
NAME                       IMAGE                      COMMAND                  SERVICE    CREATED         STATUS         PORTS
chatwoot-test-postgres-1   pgvector/pgvector:pg16     "docker-entrypoint.s…"   postgres   9 minutes ago   Up 9 minutes   127.0.0.1:5432->5432/tcp
chatwoot-test-rails-1      chatwoot/chatwoot:latest   "docker/entrypoints/…"   rails      9 minutes ago   Up 8 seconds   127.0.0.1:3000->3000/tcp
chatwoot-test-redis-1      redis:alpine               "docker-entrypoint.s…"   redis      9 minutes ago   Up 9 minutes   127.0.0.1:6379->6379/tcp
chatwoot-test-sidekiq-1    chatwoot/chatwoot:latest   "bundle exec sidekiq…"   sidekiq    9 minutes ago   Up 1 second    3000/tcp
rails-1  | + bundle install
rails-1  | postgres:5432 - accepting connections
rails-1  | Database ready to accept connections.
rails-1  | Bundle complete! 150 Gemfile dependencies, 305 gems now installed.
rails-1  | Gems in the groups 'development' and 'test' were not installed.
rails-1  | Bundled gems are installed into `/gems`
rails-1  | 2 installed gems you directly depend on are looking for funding.
rails-1  |   Run `bundle fund` for details
rails-1  | + BUNDLE='bundle check'
rails-1  | + bundle check
rails-1  | The Gemfile's dependencies are satisfied
rails-1  | + exec bundle exec rails s -p 3000 -b 0.0.0.0
rails-1  | => Booting Puma
rails-1  | => Rails 7.2.3.1 application starting in production 
rails-1  | => Run `bin/rails server --help` for more startup options
Running db:chatwoot_prepare...
db_prepare_exit=0
 Container chatwoot-test-postgres-1 Running 
 Container chatwoot-test-redis-1 Running 
 Container chatwoot-test-rails-run-5c75419d0b1c Creating 
 Container chatwoot-test-rails-run-5c75419d0b1c Created 
E, [2026-11-15T11:50:56.064219 #1] ERROR -- : Failed to configure AI Agents SDK: PG::UndefinedTable: ERROR:  relation "installation_configs" does not exist
LINE 10:  WHERE a.attrelid = '"installation_configs"'::regclass
                             ^

I, [2026-11-15T11:50:56.064904 #1]  INFO -- : [rake ip_lookup:setup] IP_LOOKUP_API_KEY empty. Skipping geoip database setup
Loading Installation config
```
Sun Nov 15 19:50:58 PST 2026
### Sun Nov 15 19:51:10 PST 2026 — verify DB + wait for HTTP ready
```
Did not find any relations.
                                                           List of databases
        Name         |  Owner   | Encoding | Locale Provider |  Collate   |   Ctype    | ICU Locale | ICU Rules |   Access privileges   
---------------------+----------+----------+-----------------+------------+------------+------------+-----------+-----------------------
 chatwoot            | postgres | UTF8     | libc            | en_US.utf8 | en_US.utf8 |            |           | 
 chatwoot_production | postgres | UTF8     | libc            | en_US.utf8 | en_US.utf8 |            |           | 
 postgres            | postgres | UTF8     | libc            | en_US.utf8 | en_US.utf8 |            |           | 
 template0           | postgres | UTF8     | libc            | en_US.utf8 | en_US.utf8 |            |           | =c/postgres          +
                     |          |          |                 |            |            |            |           | postgres=CTc/postgres
 template1           | postgres | UTF8     | libc            | en_US.utf8 | en_US.utf8 |            |           | =c/postgres          +
                     |          |          |                 |            |            |            |           | postgres=CTc/postgres
(5 rows)

HTTP ready code=302 after 1s
time_to_first_boot_sec=680
rails-1  | + echo 'Database ready to accept connections.'
rails-1  | + bundle install
rails-1  | Database ready to accept connections.
rails-1  | Bundle complete! 150 Gemfile dependencies, 305 gems now installed.
rails-1  | Gems in the groups 'development' and 'test' were not installed.
rails-1  | Bundled gems are installed into `/gems`
rails-1  | 2 installed gems you directly depend on are looking for funding.
rails-1  |   Run `bundle fund` for details
rails-1  | + BUNDLE='bundle check'
rails-1  | + bundle check
rails-1  | The Gemfile's dependencies are satisfied
rails-1  | + exec bundle exec rails s -p 3000 -b 0.0.0.0
rails-1  | => Booting Puma
rails-1  | => Rails 7.2.3.1 application starting in production 
rails-1  | => Run `bin/rails server --help` for more startup options
rails-1  | I, [2026-11-15T11:51:01.973359 #1]  INFO -- : [rake ip_lookup:setup] IP_LOOKUP_API_KEY empty. Skipping geoip database setup
rails-1  | Puma starting in single mode...
rails-1  | * Puma version: 7.2.1 ("On The Corner")
rails-1  | * Ruby version: ruby 3.4.4 (2025-05-14 revision a38531fd3f) +PRISM [x86_64-linux-musl]
rails-1  | *  Min threads: 5
rails-1  | *  Max threads: 5
rails-1  | *  Environment: production
rails-1  | *          PID: 1
rails-1  | * Listening on http://0.0.0.0:3000
rails-1  | Use Ctrl-C to stop
rails-1  | I, [2026-11-15T11:51:11.109168 #1]  INFO -- : [e8706050-bf0e-4d26-b47f-ceb88f5b3133] Started GET "/" for 172.18.0.1 at 2026-11-15 11:51:11 +0000
rails-1  | I, [2026-11-15T11:51:11.116743 #1]  INFO -- : [e8706050-bf0e-4d26-b47f-ceb88f5b3133] Processing by DashboardController#index as */*
rails-1  | I, [2026-11-15T11:51:11.225655 #1]  INFO -- : [e8706050-bf0e-4d26-b47f-ceb88f5b3133] Redirected to http://127.0.0.1:3000/installation/onboarding
rails-1  | I, [2026-11-15T11:51:11.225726 #1]  INFO -- : [e8706050-bf0e-4d26-b47f-ceb88f5b3133] Filter chain halted as :ensure_installation_onboarding rendered or redirected
rails-1  | I, [2026-11-15T11:51:11.225889 #1]  INFO -- : [e8706050-bf0e-4d26-b47f-ceb88f5b3133] Completed 302 Found in 109ms (ActiveRecord: 12.5ms (42 queries, 1 cached) | GC: 19.7ms)
NAME                       IMAGE                      COMMAND                  SERVICE    CREATED          STATUS          PORTS
chatwoot-test-postgres-1   pgvector/pgvector:pg16     "docker-entrypoint.s…"   postgres   10 minutes ago   Up 10 minutes   127.0.0.1:5432->5432/tcp
chatwoot-test-rails-1      chatwoot/chatwoot:latest   "docker/entrypoints/…"   rails      10 minutes ago   Up 21 seconds   127.0.0.1:3000->3000/tcp
chatwoot-test-redis-1      redis:alpine               "docker-entrypoint.s…"   redis      10 minutes ago   Up 10 minutes   127.0.0.1:6379->6379/tcp
chatwoot-test-sidekiq-1    chatwoot/chatwoot:latest   "bundle exec sidekiq…"   sidekiq    10 minutes ago   Up 16 seconds   3000/tcp
CONTAINER ID   NAME                       CPU %     MEM USAGE / LIMIT     MEM %     NET I/O           BLOCK I/O         PIDS
51735e2787b5   chatwoot-test-rails-1      0.00%     424.7MiB / 15.63GiB   2.65%     45.4kB / 29.6kB   406kB / 88.3MB    13
c7636f49b655   chatwoot-test-sidekiq-1    0.00%     384.4MiB / 15.63GiB   2.40%     77.7kB / 95kB     12.6MB / 13.5MB   21
a55b0a9dfd28   chatwoot-test-redis-1      0.10%     4.168MiB / 15.63GiB   0.03%     187kB / 105kB     332kB / 8.19kB    6
0903c1dcf4f0   chatwoot-test-postgres-1   0.03%     67.44MiB / 15.63GiB   0.42%     448kB / 549kB     3.19MB / 119MB    8
```
Sun Nov 15 19:51:13 PST 2026
## [3] Super admin + account

### Sun Nov 15 19:51:21 PST 2026 — onboarding signup
```
### Sun Nov 15 19:51:50 PST 2026 — POST /installation/onboarding
```
csrf_len=86
onboard_http=302
HTTP/1.1 302 Found
x-frame-options: SAMEORIGIN
x-xss-protection: 0
x-content-type-options: nosniff
x-download-options: noopen
x-permitted-cross-domain-policies: none
referrer-policy: strict-origin-when-cross-origin
location: http://127.0.0.1:3000/
content-type: text/html; charset=utf-8
cache-control: no-cache
set-cookie: _chatwoot_session=KtCzniHMBfjbUpZlEOqk7HCdyAs8a9sqNYqCT%2BFZrMgcwtwioZFSAGg2cy%2Fy5Ko2zbPxEO6ek97BxC6lxBiQ%2FPd2MfTJhBcU6Y7s1K2HU4uLTkVE0RAVoLiDM1oTAg%2Fds%2FRYuF3vMCzCbnBY5AV4uoIdm5n9nzj%2FWc0%2FjWRdR99MtJyC1Z8YV%2FRiUnKoAsx8EjEqifEO8VgDRLXjuFHQHwDBHB%2B7si8HJKFFXEmxtZe7Nmf4n4vJ0eHJYj8zapmn99Veu7mkrEa2t3F6vZkUhC2sXXY7N2%2BJM26bFgFwnSv8Rbyq5EVdxZ4G74Thm2%2BBR3ZFUiTi8C3yq%2FmTTPKO3zKjF7k440zo%2FK8b7EWRFsTg6VrZObCUlblTnNUlBOcFrj4PYGKbxNFHmnT68dKyGhb5ofdXYFzKfY5ZnAAk90E%2BTMyvoZWL6PpvkK%2FjTrXt9hbVlfilDBsNcJOqxvCx7BOlltSkYLfREJSv8NMSH%2FxMn1GKG4GxEo1o2v4je0MhsOhUDUiEfj4muNyz5c5dm32e5JYHzKxM1kRNkDiA3%2BQfKHsbhdxwRgpPWcA8PUU3sN6q%2BH0I0FGmkLKnDWcyKwIUrMHXebBAzfSZeoETDz2SsVuKIX%2Bl94lZMlSZwB7uduW6gji7cVVundThlboC2z8DLiWWY8A2doZz%2FzUG6%2BLOBfxGUuX9tOL1boqWT5cH4lua05UmEtz6SMLvDqRRw2HUYZMWQuO03EjDnajgS9pMOn8mkUoyg2oup2HRgV8ZPCzEj9ivj9KHZ4xo1eA4g8TuBXPGgiXkyA%3D%3D--3B%2FVwCmMqPG4OOT%2F--kIM4FRnFw0XPWM4HemIAnQ%3D%3D; path=/; httponly; samesite=lax
x-request-id: 77f4f908-92d7-4435-8f1c-edc5c3029a90
x-runtime: 0.591135
content-length: 0

HTTP/1.1 302 Found
x-frame-options: SAMEORIGIN
x-xss-protection: 0
x-content-type-options: nosniff
x-download-options: noopen
x-permitted-cross-domain-policies: none
referrer-policy: strict-origin-when-cross-origin
location: http://127.0.0.1:3000/installation/onboarding
content-type: text/html; charset=utf-8
cache-control: no-cache
set-cookie: _chatwoot_session=m2OFzNdHaWhsVGmcKmZV5Ad8P%2BRAaPBzjl36cm1%2BY5WZ%2FEAJoBXrOIdjPI77DWX55R%2FotidhEoyEzUa4KDAKbRLK4MeKPRkBDqIRTOtv%2BLAWpbzA5rSYWmTGMtNfuX8H0Zovm8MwXR2TuQN%2B2ItRKAPTsynSzhxmz%2FpA57whGcKchDZGQ9nK724Ny%2FyAP2tYKFR7MEZuzWot%2F71VS6PAGloP1FKO3y%2FOFnpPDXH6q25AW5KLNfHZHzYz7y3a2RPS1YBnYG4GL%2F2R1BGo841u7goZQR%2FiV8VnMdl9G7egMCqNrQ6KV3GN7F5U4%2BDyDnZLv7k76QukfzqYq6IRZO1lPykF6BLsaCIL2BcpGpfzGWGQ4LzJMyXc3jOEbxjiEJlW1SQ6Kapi93NIXU%2FMlOmortE7FGuutbORY5tLBQAALI4ohsqiU0jZknajS%2FXCrPNwdJR5SMAhjass8WFz6orO49Lh2uzpv4F4XLeCnH6JNXcsp1XM%2B0h6v%2B37uNLOOz4e6QL6DdYVN0sAJhMc1ehmX8PsgVAO95tPBoBu9SuYVmFpQCsabKxK67F7Mr5PoLWMOF5Dsr83kPxLOM%2BQqWfdjsXG7BqaoWYrsr932RiquO8VfllMRMuHS7xf5cVGIsNhNIrj0vpZPltrPEPDbOvARXLsU0Ii%2BP4VNsr%2BhLyEQtIjbPGidwP5EAEXpjIovsPgjo1IzVpGGnzaJqibMdAsIm8Ccc2%2Bz4CibA9G6FePFmNGjbQ5YDfj15tMhcoXZHbsNKoZLejdzU8mNHA5SArbC8zLrsIl1Ai1pg%3D%3D--Hoh1dRUunsk8XDJu--i5qbUt%2FUNElnRa5VGg6BWg%3D%3D; path=/; httponly; samesite=lax
x-request-id: 08cc4b7d-52d0-4f6b-803b-87fbf20ce01a
x-runtime: 0.063805
content-length: 0

login_http=401
```
Sun Nov 15 19:51:51 PST 2026
### Sun Nov 15 19:52:46 PST 2026 — rails runner create admin + check redis onboarding flag
```
ERROR:  relation "users" does not exist
LINE 1: SELECT count(*) FROM users;
                             ^
I, [2026-11-15T11:52:49.654112 #80]  INFO -- : [rake ip_lookup:setup] IP_LOOKUP_API_KEY empty. Skipping geoip database setup
onboarding_key="CHATWOOT_INSTALLATION_ONBOARDING" value="true"
users=0 accounts=0
db=chatwoot_production
### Sun Nov 15 19:53:04 PST 2026 — AccountBuilder via rails runner
```
I, [2026-11-15T11:53:08.383890 #97]  INFO -- : [rake ip_lookup:setup] IP_LOOKUP_API_KEY empty. Skipping geoip database setup
2026-11-15T11:53:09.027Z pid=97 tid=2a1 INFO: Sidekiq 7.3.10 connecting to Redis with options {size: 10, pool_name: "internal", url: "redis://:REDACTED@redis:6379", reconnect_attempts: 2, timeout: 1, password: "REDACTED"}
I, [2026-11-15T11:53:09.029826 #97]  INFO -- : [ActiveJob] Enqueued Avatar::AvatarFromGravatarJob (Job ID: 5b95a976-3a69-4705-9e64-b6e3bf7727ba) to Sidekiq(purgable) at 2026-11-15 11:53:39 UTC with arguments: #<GlobalID:0x00007f70bfb9b4a0 @uri=#<URI::GID gid://chatwoot/User/2>>, "admin@kstest.local"
ERROR=ActiveRecord::RecordInvalid: Validation failed: Password must contain at least 1 special character  ( !@#$%^&*()_+-=[]{}|"/\.,`<>:;?~'), Password confirmation must contain at least 1 special character  ( !@#$%^&*()_+-=[]{}|"/\.,`<>:;?~')
/gems/ruby/3.4.0/gems/activerecord-7.2.3.1/lib/active_record/validations.rb:87:in 'ActiveRecord::Validations#raise_validation_error'
/gems/ruby/3.4.0/gems/activerecord-7.2.3.1/lib/active_record/validations.rb:54:in 'ActiveRecord::Validations#save!'
/gems/ruby/3.4.0/gems/activerecord-7.2.3.1/lib/active_record/transactions.rb:366:in 'block in ActiveRecord::Transactions#save!'
/gems/ruby/3.4.0/gems/activerecord-7.2.3.1/lib/active_record/transactions.rb:418:in 'block (2 levels) in ActiveRecord::Transactions#with_transaction_returning_status'
/gems/ruby/3.4.0/gems/activerecord-7.2.3.1/lib/active_record/connection_adapters/abstract/database_statements.rb:359:in 'ActiveRecord::ConnectionAdapters::DatabaseStatements#transaction'
/gems/ruby/3.4.0/gems/activerecord-7.2.3.1/lib/active_record/transactions.rb:414:in 'block in ActiveRecord::Transactions#with_transaction_returning_status'
/gems/ruby/3.4.0/gems/activerecord-7.2.3.1/lib/active_record/connection_adapters/abstract/connection_pool.rb:425:in 'ActiveRecord::ConnectionAdapters::ConnectionPool#with_connection'
/gems/ruby/3.4.0/gems/activerecord-7.2.3.1/lib/active_record/connection_handling.rb:298:in 'ActiveRecord::ConnectionHandling#with_connection'
/gems/ruby/3.4.0/gems/activerecord-7.2.3.1/lib/active_record/transactions.rb:410:in 'ActiveRecord::Transactions#with_transaction_returning_status'
/gems/ruby/3.4.0/gems/activerecord-7.2.3.1/lib/active_record/transactions.rb:366:in 'ActiveRecord::Transactions#save!'
users=0 accounts=0 account_users=0
onboarding_after=nil
```
Sun Nov 15 19:53:09 PST 2026
### Sun Nov 15 19:53:33 PST 2026 — recreate admin with valid password
```
I, [2026-11-15T11:53:36.848472 #119]  INFO -- : [rake ip_lookup:setup] IP_LOOKUP_API_KEY empty. Skipping geoip database setup
2026-11-15T11:53:37.427Z pid=119 tid=2an INFO: Sidekiq 7.3.10 connecting to Redis with options {size: 10, pool_name: "internal", url: "redis://:REDACTED@redis:6379", reconnect_attempts: 2, timeout: 1, password: "REDACTED"}
I, [2026-11-15T11:53:37.430096 #119]  INFO -- : [ActiveJob] Enqueued Avatar::AvatarFromGravatarJob (Job ID: 3dd274d3-68dc-4ffd-a060-e98bd5f76ba8) to Sidekiq(purgable) at 2026-11-15 11:54:07 UTC with arguments: #<GlobalID:0x00007fc5385c61d8 @uri=#<URI::GID gid://chatwoot/User/3>>, "admin@kstest.local"
I, [2026-11-15T11:53:37.470202 #119]  INFO -- : [ActiveJob] Enqueued EventDispatcherJob (Job ID: d48c70cc-e241-40c5-ab19-a2fce5e0584e) to Sidekiq(critical) with arguments: "account.created", Sun, 15 Nov 2026 11:53:37.469061414 UTC +00:00, {account: #<GlobalID:0x00007fc537d5ae40 @uri=#<URI::GID gid://chatwoot/Account/3>>}
I, [2026-11-15T11:53:37.481170 #119]  INFO -- : [ActiveJob] Enqueued EventDispatcherJob (Job ID: 19c99791-0a85-4d2a-8bb9-48dc1ef7cdab) to Sidekiq(critical) with arguments: "agent.added", Sun, 15 Nov 2026 11:53:37.480595420 UTC +00:00, {account: #<GlobalID:0x00007fc537bdefd0 @uri=#<URI::GID gid://chatwoot/Account/3>>}
ok users=1 accounts=1
user id=3 email=admin@kstest.local type=SuperAdmin
account id=3 name=KS Test
account_user account=3 user=3 role=administrator
access_token_present=true token_id=3
ACCESS_TOKEN_VALUE=<redacted>
login_http=200
profile id 3 email admin@kstest.local accounts [(3, 'KS Test')]
```
Sun Nov 15 19:53:38 PST 2026
## [4] Create inboxes via API

### Sun Nov 15 19:54:06 PST 2026 — website + API + email inboxes
```
website_inbox id= 1 name= KS Website channel_type= Channel::WebWidget
website_token=<redacted> present= True len= 24
inbox_identifier=<redacted> present= False len= 0
keys= ['allow_messages_after_resolved', 'allowed_domains', 'auto_assignment_config', 'avatar_url', 'business_name', 'callback_webhook_url', 'channel_id', 'channel_type', 'continuity_via_email', 'csat_config', 'csat_survey_enabled', 'enable_auto_assignment', 'enable_email_collect', 'greeting_enabled', 'greeting_message', 'hmac_mandatory', 'hmac_token', 'id', 'lock_to_single_conversation', 'messaging_service_sid', 'name', 'out_of_office_message', 'phone_number', 'pre_chat_form_enabled', 'pre_chat_form_options', 'provider', 'reply_time', 'selected_feature_flags', 'sender_name_type', 'timezone', 'web_widget_script', 'website_token', 'website_url', 'welcome_tagline', 'welcome_title', 'widget_color', 'working_hours', 'working_hours_enabled']
{
  "id": 1,
  "avatar_url": "",
  "channel_id": 1,
  "name": "KS Website",
  "channel_type": "Channel::WebWidget",
  "greeting_enabled": false,
  "greeting_message": null,
  "working_hours_enabled": false,
  "enable_email_collect": true,
  "csat_survey_enabled": false,
  "csat_config": {},
  "enable_auto_assignment": true,
  "auto_assignment_config": {},
  "out_of_office_message": null,
  "working_hours": [
    {
      "day_of_week": 0,
      "closed_all_day": true,
      "open_hour": null,
      "open_minutes": null,
      "close_hour": null,
      "close_minutes": null,
      "open_all_day": false
    },
    {
      "day_of_week": 1,
      "closed_all_day": false,
      "open_hour": 9,
      "open_minutes": 0,
      "close_hour": 17,
      "close_minutes": 0,
      "open_all_day": false
    },
    {
      "day_of_week": 2,
      "closed_all_day": false,
      "open_hour": 9,
      "open_minutes": 0,
      "close_hour": 17,
      "close_minutes": 0,
      "open_all_day": false
    },
    {
      "day_of_week": 3,
      "closed_all_day": false,
      "open_hour": 9,
      "open_minutes": 0,
      "close_hour": 17,
      "close_minutes": 0,
      "open_all_day": false
    },
    {
      "day_of_week": 4,
      "closed_all_day": false,
      "open_hour": 9,
      "open_minutes": 0,
      "close_hour": 17,
      "close_minutes": 0,
      "open_all_day": false
    },
    {
      "day_of_week": 5,
      "closed_all_day": false,
      "open_hour": 9,
      "open_minutes": 0,
     
docker_bridge_gateway=172.18.0.1
api_inbox id= 2 name= KS API Channel channel_type= Channel::Api
webhook_url= http://host.docker.internal:8098/
api_inbox_identifier present= True
{
  "id": 2,
  "avatar_url": "",
  "channel_id": 1,
  "name": "KS API Channel",
  "channel_type": "Channel::Api",
  "greeting_enabled": false,
  "greeting_message": null,
  "working_hours_enabled": false,
  "enable_email_collect": true,
  "csat_survey_enabled": false,
  "csat_config": {},
  "enable_auto_assignment": true,
  "auto_assignment_config": {},
  "out_of_office_message": null,
  "working_hours": [
    {
      "day_of_week": 0,
      "closed_all_day": true,
      "open_hour": null,
      "open_minutes": null,
      "close_hour": null,
      "close_minutes": null,
      "open_all_day": false
    },
    {
      "day_of_week": 1,
      "closed_all_day": false,
      "open_hour": 9,
      "open_minutes": 0,
      "close_hour": 17,
      "close_minutes": 0,
      "open_all_day": false
    },
    {
      "day_of_week": 2,
      "closed_all_day": false,
      "open_hour": 9,
      "open_minutes": 0,
      "close_hour": 17,
      "close_minutes": 0,
      "open_all_day": false
    },
    {
      "day_of_week": 3,
      "closed_all_day": false,
      "open_hour": 9,
      "open_minutes": 0,
      "close_hour": 17,
      "close_minutes": 0,
      "open_all_day": false
    },
    {
  
email_inbox_response:
{
  "id": 3,
  "avatar_url": "",
  "channel_id": 1,
  "name": "KS Email",
  "channel_type": "Channel::Email",
  "greeting_enabled": false,
  "greeting_message": null,
  "working_hours_enabled": false,
  "enable_email_collect": true,
  "csat_survey_enabled": false,
  "csat_config": {},
  "enable_auto_assignment": true,
  "auto_assignment_config": {},
  "out_of_office_message": null,
  "working_hours": [
    {
      "day_of_week": 0,
      "closed_all_day": true,
      "open_hour": null,
      "open_minutes": null,
      "close_hour": null,
      "close_minutes": null,
      "open_all_day": false
    },
    {
      "day_of_week": 1,
      "closed_all_day": false,
      "open_hour": 9,
      "open_minutes": 0,
      "close_hour": 17,
      "close_minutes": 0,
      "open_all_day": false
    },
    {
      "day_of_week": 2,
      "closed_all_day": false,
      "open_hour": 9,
      "open_minutes": 0,
      "close_hour": 17,
      "close_minutes": 0,
      "open_all_day": false
    },
    {
      "day_of_week": 3,
      "closed_all_day": false,
      "open_hour": 9,
      "open_minutes": 0,
      "close_hour": 17,
      "close_minutes": 0,
      "open_all_day": false
    },
    {
      "day_of_week": 4,
      "closed_all_day": false,
      "open_hour": 9,
      "open_minutes": 0,
      "close_hour": 17,
      "close_minutes": 0,
      "open_all_day": false
    },
    {
      "day_of_week": 5,
      "closed_all_day": false,
      "open_hour": 9,
      "open_minutes": 0,
      "close_hour": 17,
      "close_minutes": 0,
      "open_all_day": false
    },
    {
      "day_of_week": 6,
      "closed_all_day": true,
      "open_hour": null,
      "open_minutes": null,
      "close_hour": null,
      "close_minutes": null,
      "open_all_day": false
    }
  ],
  "timezone": "UTC",
  "callback_webhook_url": null,
  "allow_messages_after_resolved": true,
  "lock_to_single_conversation": false,
  "sender_name_type": "friendly",
  "business_name": null,
  "allowed_domains": null,
email inbox created
```
Sun Nov 15 19:54:06 PST 2026

## [5–10] Continuation — resume after step 4

### Sun Nov 15 20:08:08 PST 2026 — resume: stack up, fix bot bind for docker reachability
```
rails http_code=200; inboxes: website=1 api=2 email=3; account=3
existing listeners: widget :8099 pid 2072866, bot :8098 pid 2072867 (bound 127.0.0.1 — unreachable from container)
host.docker.internal -> 172.17.0.1; compose gateway 172.18.0.1; wget from rails: Connection refused
fix: bind bot to 0.0.0.0:8098; restart bot
```
Sun Nov 15 20:08:08 PST 2026
### Sun Nov 15 20:08:10 PST 2026 — bot restarted
```
bot_pid=2080002
from_rails_wget: {"ok": true, "service": "chatwoot-test-bot"}
```
Sun Nov 15 20:08:10 PST 2026

## [5] Widget page + public client API visitor simulation

### Sun Nov 15 20:08:28 PST 2026 — verify widget page + sdk.js
```
widget_index=200
sdk_js=200 size=21995
widget_server_pid=2072866 (existing)
```
### Sun Nov 15 20:08:28 PST 2026 — public API create contact
```
POST /public/api/v1/inboxes/{inbox_identifier}/contacts
{"status": 404, "error": "Not Found"}
contact_id= source_id=<redacted>
```
### Sun Nov 15 20:08:28 PST 2026 — public API create conversation
```
conversation_id=
```
### Sun Nov 15 20:08:28 PST 2026 — public API send message (pre-bot baseline)
```
```
Sun Nov 15 20:08:28 PST 2026
### Sun Nov 15 20:09:54 PST 2026 — note: public /inboxes/:id is Channel::Api only in v4.19.1
```
website_token public API -> 404 (find_by Channel::Api.identifier)
CW_WEB_INBOX_IDENTIFIER was set to website_token (wrong for public API)
using: (a) /api/v1/widget/* + website_token for website inbox
        (b) /public/api/v1/inboxes/{api_identifier} for API inbox
DB=chatwoot_production (not chatwoot)
```
### Sun Nov 15 20:09:58 PST 2026 — widget API: config + conversation + message
```
config_keys ['website_channel_config', 'contact', 'global_config']
contact {'id': 2, 'name': 'aged-morning-130', 'email': None, 'pubsub_token': '<redacted>'}
has_contact True
conv_keys ['error']
{}
errors Resource could not be found
```
### Sun Nov 15 20:09:58 PST 2026 — public API on API inbox (identifier)
```
{'source_id': '<redacted>', 'pubsub_token': '<redacted>', 'id': 3, 'name': 'Public API Visitor', 'email': 'public.api@example.com', 'phone_number': None}
api_inbox_conversation_id=1
{'id': 1, 'content': 'Hello from public client API on API inbox.', 'message_type': 0, 'conversation_id': 1}
```
Sun Nov 15 20:09:59 PST 2026
### Sun Nov 15 20:10:16 PST 2026 — widget API retry with website_channel_config.auth_token
```
keys ['id', 'inbox_id', 'contact_last_seen_at', 'status', 'messages', 'custom_attributes', 'contact']
{'id': 2, 'inbox_id': 1, 'status': 'open', 'uuid': None, 'contact_id': None, 'error': None, 'messages': [{'id': 2, 'content': 'Hi from website widget path', 'message_type': 0, 'content_type': 'text', 'content_attributes': {'in_reply_to': None}, 'created_at': 1794744616, 'conversation_id': 2, 'sender': {'additional_attributes': {'company_name': 'Example'}, 'custom_attributes': {}, 'email': 'mia.widget@example.com', 'id': 4, 'identifier': None, 'name': 'Visitor Mia', 'phone_number': None, 'thumbnail': '', 'blocked': False, 'contact_type': 'lead', 'type': 'contact', 'company_id': 1}}]}
msg0 {'id': 2, 'content': 'Hi from website widget path', 'message_type': 0}
msg_keys ['id', 'content', 'inbox_id', 'conversation_id', 'message_type', 'created_at', 'private', 'source_id', 'content_attributes', 'sender']
{'id': 3, 'content': 'Do you have 7ft longboards for rent?', 'message_type': 0, 'conversation_id': 2, 'error': None, 'errors': None}
```

## [6] Agent bot create + assign + reply/handoff

### Sun Nov 15 20:10:33 PST 2026 — create agent bot
```
{'id': 1, 'name': 'KS Surf Bot', 'description': 'Rental FAQ bot for pilot', 'outgoing_url': 'http://host.docker.internal:8098/', 'access_token': '<redacted>', 'account_id': 3}
all_keys ['id', 'name', 'description', 'thumbnail', 'outgoing_url', 'bot_type', 'bot_config', 'account_id', 'access_token', 'secret', 'system_bot']
```
### Sun Nov 15 20:10:38 PST 2026 — assign agent bot to website inbox
```
bot_id=1 assigned to inbox 1
```
bot_listener_pid=2080002
{"ok": true, "service": "chatwoot-test-bot"}Sun Nov 15 20:10:38 PST 2026
### Sun Nov 15 20:10:52 PST 2026 — bot reply latency test (longboard question)
```
new_conv_id=3 initial_status=pending
FAIL: no bot reply after 20s
events.jsonl lines=0
```
Sun Nov 15 20:11:13 PST 2026
### Sun Nov 15 20:12:00 PST 2026 — agent_bot assign via rails runner (API set_agent_bot returned 200 but left AgentBotInbox empty)
```
assigned inbox 1 -> agent_bot 1 via AgentBotInbox; verified Inbox.find(1).agent_bot=1
```
### Sun Nov 15 20:12:00 PST 2026 — bot reply latency test retry
```
conv_id=4 status=pending
FAIL no bot reply; events=0
lines 0
sidekiq-1  | I, [2026-11-15T12:12:00.912954 #1]  INFO -- : [ActiveJob] [ActionCableBroadcastJob] [4c61d1f9-6241-4579-8ab1-9d702db81027] Performing ActionCableBroadcastJob (Job ID: 4c61d1f9-6241-4579-8ab1-9d702db81027) from Sidekiq(critical) enqueued at 2026-11-15T12:12:00.894198491Z with arguments: ["NYUFWw6zfDoCrMiAJ4TZVzhK", "yHvDnstXnNUXUZ4ieyXpxctc"], "conversation.updated", {additional_attributes: {"browser" => {"device_name" => "Unknown", "browser_name" => "Unknown Browser", "platform_name" => "Unknown", "browser_version" => "0.0", "platform_version" => "0"}, "referer" => nil, "initiated_at" => {"timestamp" => "2026-11-15T20:12:00+08:00"}, "browser_language" => nil}, can_reply: true, channel: "Channel::WebWidget", contact_inbox: #<GlobalID:0x00007f77c0532110 @uri=#<URI::GID gid://chatwoot/ContactInbox/6>>, id: 4, inbox_id: 1, messages: [{id: 6, content: "Do you have 7ft longboards for rent?", account_id: 3, inbox_id: 1, conversation_id: 4, message_type: 0, created_at: 1794744720, updated_at: Sun, 15 Nov 2026 12:12:00.741027000 UTC +00:00, private: false, status: "sent", source_id: nil, content_type: "text", content_attributes: {"in_reply_to" => nil}, sender_type: "Contact", sender_id: 6, external_source_ids: {}, additional_attributes: {}, processed_message_content: "Do you have 7ft longboards for rent?", sentiment: {}, conversation: {assignee_id: nil, unread_count: 1, last_activity_at: 1794744720, contact_inbox: {source_id: "02bee029-4cbb-4b78-8c52-1d0b8fec93ee"}}, sender: {additional_attributes: {"company_name" => "Example"}, custom_attributes: {}, email: "bot.tester2@example.com", id: 6, identifier: nil, name: "Bot Tester 2", phone_number: nil, thumbnail: "", blocked: false, contact_type: "lead", type: "contact", company_id: 1}}], labels: [], meta: {sender: {additional_attributes: {"company_name" => "Example"}, custom_attributes: {}, email: "bot.tester2@example.com", id: 6, identifier: nil, name: "Bot Tester 2", phone_number: nil, thumbnail: "", blocked: false, contact_type: "lead", type: "contact", company_id: 1}, assignee: {id: 1, name: "KS Surf Bot", avatar_url: "", type: "agent_bot"}, assignee_type: "AgentBot", team: nil, hmac_verified: false}, status: "open", custom_attributes: {}, snoozed_until: nil, unread_count: 1, first_reply_created_at: nil, priority: nil, waiting_since: 1794744720, agent_last_seen_at: 0, contact_last_seen_at: 0, last_activity_at: 1794744720, timestamp: 1794744720, created_at: 1794744720, updated_at: 1794744720.8283865, account_id: 3}
sidekiq-1  | W, [2026-11-15T12:12:00.917798 #1]  WARN -- : [ActiveJob] [AgentBots::WebhookJob] [13901787-a98f-4373-8210-8cbf5abd6fab] Exception: Invalid webhook URL http://host.docker.internal:8098/ : Hostname 'host.docker.internal' has no public ip addresses
sidekiq-1  | I, [2026-11-15T12:12:00.919253 #1]  INFO -- : [ActiveJob] [AgentBots::WebhookJob] [13901787-a98f-4373-8210-8cbf5abd6fab] Performed AgentBots::WebhookJob (Job ID: 13901787-a98f-4373-8210-8cbf5abd6fab) from Sidekiq(high) in 33.88ms
sidekiq-1  | I, [2026-11-15T12:12:00.915870 #1]  INFO -- : [ActiveJob] [AgentBots::WebhookJob] [a7a232ed-a656-4d3f-980b-85c75ce8ad8e] Performing AgentBots::WebhookJob (Job ID: a7a232ed-a656-4d3f-980b-85c75ce8ad8e) from Sidekiq(high) enqueued at 2026-11-15T12:12:00.902063203Z with arguments: "http://host.docker.internal:8098/", {additional_attributes: {"browser" => {"device_name" => "Unknown", "browser_name" => "Unknown Browser", "platform_name" => "Unknown", "browser_version" => "0.0", "platform_version" => "0"}, "referer" => nil, "initiated_at" => {"timestamp" => "2026-11-15T20:12:00+08:00"}, "browser_language" => nil}, can_reply: true, channel: "Channel::WebWidget", contact_inbox: #<GlobalID:0x00007f77c051d508 @uri=#<URI::GID gid://chatwoot/ContactInbox/6>>, id: 4, inbox_id: 1, messages: [{id: 6, content: "Do you have 7ft longboards for rent?", account_id: 3, inbox_id: 1, conversation_id: 4, message_type: 0, created_at: 1794744720, updated_at: Sun, 15 Nov 2026 12:12:00.741027000 UTC +00:00, private: false, status: "sent", source_id: nil, content_type: "text", content_attributes: {"in_reply_to" => nil}, sender_type: "Contact", sender_id: 6, external_source_ids: {}, additional_attributes: {}, processed_message_content: "Do you have 7ft longboards for rent?", sentiment: {}, conversation: {assignee_id: nil, unread_count: 1, last_activity_at: 1794744720, contact_inbox: {source_id: "02bee029-4cbb-4b78-8c52-1d0b8fec93ee"}}, sender: {additional_attributes: {"company_name" => "Example"}, custom_attributes: {}, email: "bot.tester2@example.com", id: 6, identifier: nil, name: "Bot Tester 2", phone_number: nil, thumbnail: "", blocked: false, contact_type: "lead", type: "contact", company_id: 1}}], labels: [], meta: {sender: {additional_attributes: {"company_name" => "Example"}, custom_attributes: {}, email: "bot.tester2@example.com", id: 6, identifier: nil, name: "Bot Tester 2", phone_number: nil, thumbnail: "", blocked: false, contact_type: "lead", type: "contact", company_id: 1}, assignee: {id: 1, name: "KS Surf Bot", avatar_url: "", type: "agent_bot"}, assignee_type: "AgentBot", team: nil, hmac_verified: false}, status: "open", custom_attributes: {}, snoozed_until: nil, unread_count: 1, first_reply_created_at: nil, priority: nil, waiting_since: 1794744720, agent_last_seen_at: 0, contact_last_seen_at: 0, last_activity_at: 1794744720, timestamp: 1794744720, created_at: 1794744720, updated_at: 1794744720.8283865, account: {id: 3, name: "KS Test"}, event: "conversation_updated", changed_attributes: [{"status" => {previous_value: "pending", current_value: "open"}}, {"updated_at" => {previous_value: Sun, 15 Nov 2026 12:12:00.768051000 UTC +00:00, current_value: Sun, 15 Nov 2026 12:12:00.828386545 UTC +00:00}}, {"status_changed_at" => {previous_value: Sun, 15 Nov 2026 12:12:00.729311000 UTC +00:00, current_value: Sun, 15 Nov 2026 12:12:00.828244000 UTC +00:00}}]}, :agent_bot_webhook, {secret: "[REDACTED]", delivery_id: "73e3ae7c-1ba2-4140-a4b8-5fba06920bc8"}
sidekiq-1  | I, [2026-11-15T12:12:00.916828 #1]  INFO -- : [ActiveJob] [AgentBots::WebhookJob] [43d89f43-8a93-4cb3-9815-e8435a705b62] Enqueued Conversations::ActivityMessageJob (Job ID: 7d02cb4a-1d91-4860-a035-5c51f5885ce8) to Sidekiq(high) with arguments: #<GlobalID:0x00007f77c0519818 @uri=#<URI::GID gid://chatwoot/Conversation/4>>, {account_id: 3, inbox_id: 1, message_type: :activity, content: "Conversation was marked open by system due to an error with the agent bot."}
sidekiq-1  | W, [2026-11-15T12:12:00.924923 #1]  WARN -- : [ActiveJob] [AgentBots::WebhookJob] [43d89f43-8a93-4cb3-9815-e8435a705b62] Exception: Invalid webhook URL http://host.docker.internal:8098/ : Hostname 'host.docker.internal' has no public ip addresses
sidekiq-1  | I, [2026-11-15T12:12:00.925219 #1]  INFO -- : [ActiveJob] [AgentBots::WebhookJob] [43d89f43-8a93-4cb3-9815-e8435a705b62] Performed AgentBots::WebhookJob (Job ID: 43d89f43-8a93-4cb3-9815-e8435a705b62) from Sidekiq(high) in 138.4ms
sidekiq-1  | I, [2026-11-15T12:12:00.922829 #1]  INFO -- : [ActiveJob] [Conversations::ActivityMessageJob] [7d02cb4a-1d91-4860-a035-5c51f5885ce8] Performing Conversations::ActivityMessageJob (Job ID: 7d02cb4a-1d91-4860-a035-5c51f5885ce8) from Sidekiq(high) enqueued at 2026-11-15T12:12:00.913555495Z with arguments: #<GlobalID:0x00007f77c0511a78 @uri=#<URI::GID gid://chatwoot/Conversation/4>>, {account_id: 3, inbox_id: 1, message_type: :activity, content: "Conversation was marked open by system due to an error with the agent bot."}
sidekiq-1  | W, [2026-11-15T12:12:00.929208 #1]  WARN -- : [ActiveJob] [AgentBots::WebhookJob] [a7a232ed-a656-4d3f-980b-85c75ce8ad8e] Exception: Invalid webhook URL http://host.docker.internal:8098/ : Hostname 'host.docker.internal' has no public ip addresses
sidekiq-1  | I, [2026-11-15T12:12:00.929413 #1]  INFO -- : [ActiveJob] [AgentBots::WebhookJob] [a7a232ed-a656-4d3f-980b-85c75ce8ad8e] Performed AgentBots::WebhookJob (Job ID: a7a232ed-a656-4d3f-980b-85c75ce8ad8e) from Sidekiq(high) in 25.77ms
sidekiq-1  | I, [2026-11-15T12:12:01.100657 #1]  INFO -- : [ActiveJob] [Conversations::ActivityMessageJob] [7d02cb4a-1d91-4860-a035-5c51f5885ce8] Enqueued ActionCableBroadcastJob (Job ID: d4153e45-b942-4026-88b6-7607a5599b4e) to Sidekiq(critical) with arguments: ["NYUFWw6zfDoCrMiAJ4TZVzhK"], "message.created", {id: 7, content: "Conversation was marked open by system due to an error with the agent bot.", account_id: 3, inbox_id: 1, conversation_id: 4, message_type: 2, created_at: 1794744720, updated_at: Sun, 15 Nov 2026 12:12:00.950962015 UTC +00:00, private: false, status: "sent", source_id: nil, content_type: "text", content_attributes: {}, sender_type: nil, sender_id: nil, external_source_ids: {}, additional_attributes: {}, processed_message_content: "Conversation was marked open by system due to an error with the agent bot.", sentiment: {}, conversation: {assignee_id: nil, unread_count: 1, last_activity_at: 1794744720, contact_inbox: {source_id: "02bee029-4cbb-4b78-8c52-1d0b8fec93ee"}}}
sidekiq-1  | I, [2026-11-15T12:12:01.101463 #1]  INFO -- : [ActiveJob] [ActionCableBroadcastJob] [d4153e45-b942-4026-88b6-7607a5599b4e] Performing ActionCableBroadcastJob (Job ID: d4153e45-b942-4026-88b6-7607a5599b4e) from Sidekiq(critical) enqueued at 2026-11-15T12:12:01.100031280Z with arguments: ["NYUFWw6zfDoCrMiAJ4TZVzhK"], "message.created", {id: 7, content: "Conversation was marked open by system due to an error with the agent bot.", account_id: 3, inbox_id: 1, conversation_id: 4, message_type: 2, created_at: 1794744720, updated_at: Sun, 15 Nov 2026 12:12:00.950962015 UTC +00:00, private: false, status: "sent", source_id: nil, content_type: "text", content_attributes: {}, sender_type: nil, sender_id: nil, external_source_ids: {}, additional_attributes: {}, processed_message_content: "Conversation was marked open by system due to an error with the agent bot.", sentiment: {}, conversation: {assignee_id: nil, unread_count: 1, last_activity_at: 1794744720, contact_inbox: {source_id: "02bee029-4cbb-4b78-8c52-1d0b8fec93ee"}}}
```
Sun Nov 15 20:12:16 PST 2026
### Sun Nov 15 20:12:38 PST 2026 — enable SAFE_FETCH_ALLOW_PRIVATE_NETWORK (SSRF guard blocked host.docker.internal)
```
sidekiq error: Invalid webhook URL ... Hostname host.docker.internal has no public ip addresses
fix: SAFE_FETCH_ALLOW_PRIVATE_NETWORK=true then recreate rails+sidekiq
```
 Container chatwoot-test-postgres-1 Running 
 Container chatwoot-test-redis-1 Recreate 
 Container chatwoot-test-redis-1 Recreated 
 Container chatwoot-test-sidekiq-1 Recreate 
 Container chatwoot-test-rails-1 Recreate 
 Container chatwoot-test-rails-1 Recreated 
 Container chatwoot-test-sidekiq-1 Recreated 
 Container chatwoot-test-redis-1 Starting 
 Container chatwoot-test-redis-1 Started 
 Container chatwoot-test-sidekiq-1 Starting 
 Container chatwoot-test-rails-1 Starting 
 Container chatwoot-test-sidekiq-1 Started 
 Container chatwoot-test-rails-1 Started 
rails_ready 8s code=200
SAFE_FETCH=
I, [2026-11-15T12:13:07.185777 #50]  INFO -- : [rake ip_lookup:setup] IP_LOOKUP_API_KEY empty. Skipping geoip database setup
agent_bot=1
Sun Nov 15 20:13:07 PST 2026
bot_pid=2080002
agent_bot=1
### Sun Nov 15 20:17:40 PST 2026 — SAFE_FETCH enabled; bot reply test
```
conv=5 status=pending
OK after=1s latency_ms=1673 events=3
reply=Aloha! Thanks for asking. We usually have 7ft longboards for rent — walk-ins welcome, or tell me your preferred date/time and I'll note it for the team.
```
### Sun Nov 15 20:18:11 PST 2026 — handoff test (I want a human)
```
handoff_conv=6 initial=pending
handoff_ok after=1s latency_ms=1296 status=open
handoff_msg=Connecting you to a human agent now. Someone from KS Surf will be with you shortly.
```
### Sun Nov 15 20:18:12 PST 2026 — API inbox webhook_url events check
```
api_inbox 2 webhook set callback False
I, [2026-11-15T12:18:17.171294 #83]  INFO -- : [rake ip_lookup:setup] IP_LOOKUP_API_KEY empty. Skipping geoip database setup
webhook_url_set=true
webhook=http://host.docker.internal:8098/
api_conv=7 msg_id=13
api_inbox_events_received=4
evt conversation_created inbox 2 content None
evt message_created inbox 2 content API inbox webhook ping
evt message_created inbox 2 content Aloha! Thanks for asking. We usually hav
evt conversation_updated inbox 2 content None
```
Sun Nov 15 20:18:20 PST 2026

## [7] Labels + custom attributes

### Sun Nov 15 20:18:56 PST 2026 — create labels
```
{'id': 1, 'title': 'lead-rental', 'color': '#1f93ff'}
{'id': 2, 'title': 'lead-lesson', 'color': '#1f93ff'}
{'id': 3, 'title': 'lead-shop', 'color': '#1f93ff'}
{'id': 4, 'title': 'source-website', 'color': '#1f93ff'}
{'id': 5, 'title': 'source-whatsapp', 'color': '#1f93ff'}
```
### Sun Nov 15 20:18:56 PST 2026 — custom attribute definitions
```
{'id': 1, 'attribute_key': 'lead_source', 'attribute_model': 'conversation_attribute', 'attribute_display_type': 'list', 'attribute_values': ['website', 'whatsapp', 'walk-in', 'referral'], 'error': None, 'errors': None}
{'id': 2, 'attribute_key': 'language', 'attribute_model': 'contact_attribute', 'attribute_display_type': 'text', 'error': None, 'errors': None}
```
### Sun Nov 15 20:18:56 PST 2026 — apply labels + attrs to conv 5 and contact
```
{'payload': ['lead-rental', 'source-website']}
conv_attrs={'lead_source': 'website'}
contact_id=7
{'id': 7, 'name': 'Bot Tester 3', 'custom_attributes': {'language': 'en'}}
```
Sun Nov 15 20:18:56 PST 2026

## [8] Dashboard pulls / reports

### Sun Nov 15 20:18:56 PST 2026 — conversations list/filters/meta + v2 reports
```
open_conversations None count_payload 6
pending_meta {'mine_count': 0, 'assigned_count': 1, 'unassigned_count': 0, 'all_count': 1}
labels_filter_keys ['data'] meta {'mine_count': 0, 'assigned_count': 0, 'unassigned_count': 0, 'all_count': 0}
conversations_meta {'meta': {'mine_count': 0, 'assigned_count': 2, 'unassigned_count': 4, 'all_count': 6}}
summary_fields ['conversations_count', 'incoming_messages_count', 'outgoing_messages_count', 'avg_first_response_time', 'avg_resolution_time', 'resolutions_count', 'reply_time', 'previous']
summary {'conversations_count': 7, 'incoming_messages_count': 8, 'outgoing_messages_count': 3, 'avg_first_response_time': None, 'avg_resolution_time': None, 'resolutions_count': 0, 'reply_time': None, 'previous': {'conversations_count': 0, 'incoming_messages_count': 0, 'outgoing_messages_count': 0, 'avg_first_response_time': None, 'avg_resolution_time': None, 'resolutions_count': 0, 'reply_time': None}}
reports_type list len 8
sample [{'value': 0, 'timestamp': 1794096000}, {'value': 0, 'timestamp': 1794182400}]
label_report {'error': 'Resource could not be found'}
agent_report_sample {'error': 'Resource could not be found'}
inbox_report {'error': 'Resource could not be found'}
avg_first_response [{'value': 0, 'timestamp': 1794096000, 'count': 0}, {'value': 0, 'timestamp': 1794182400, 'count': 0}]
dashboard_feed_notes: summary has counts/resolutions/response times; label/inbox/agent breakdowns usable for lead-by-source if labels applied consistently; bot vs human not a first-class metric — infer via assignee_type/status pending→open
```
Sun Nov 15 20:18:57 PST 2026
### Sun Nov 15 20:19:22 PST 2026 — alternate report endpoints (label/agent/inbox 404 on type=)
```
                     api_v1_account_captain_message_reports POST     /api/v1/accounts/:account_id/captain/message_reports(.:format)                                              api/v1/accounts/captain/message_reports#create {format: "json"}
                       agent_api_v2_account_summary_reports GET      /api/v2/accounts/:account_id/summary_reports/agent(.:format)                                                api/v2/accounts/summary_reports#agent {format: "json"}
                        team_api_v2_account_summary_reports GET      /api/v2/accounts/:account_id/summary_reports/team(.:format)                                                 api/v2/accounts/summary_reports#team {format: "json"}
                       inbox_api_v2_account_summary_reports GET      /api/v2/accounts/:account_id/summary_reports/inbox(.:format)                                                api/v2/accounts/summary_reports#inbox {format: "json"}
                       label_api_v2_account_summary_reports GET      /api/v2/accounts/:account_id/summary_reports/label(.:format)                                                api/v2/accounts/summary_reports#label {format: "json"}
                     channel_api_v2_account_summary_reports GET      /api/v2/accounts/:account_id/summary_reports/channel(.:format)                                              api/v2/accounts/summary_reports#channel {format: "json"}
                             summary_api_v2_account_reports GET      /api/v2/accounts/:account_id/reports/summary(.:format)                                                      api/v2/accounts/reports#summary {format: "json"}
                         bot_summary_api_v2_account_reports GET      /api/v2/accounts/:account_id/reports/bot_summary(.:format)                                                  api/v2/accounts/reports#bot_summary {format: "json"}
                              agents_api_v2_account_reports GET      /api/v2/accounts/:account_id/reports/agents(.:format)                                                       api/v2/accounts/reports#agents {format: "json"}
                             inboxes_api_v2_account_reports GET      /api/v2/accounts/:account_id/reports/inboxes(.:format)                                                      api/v2/accounts/reports#inboxes {format: "json"}
                              labels_api_v2_account_reports GET      /api/v2/accounts/:account_id/reports/labels(.:format)                                                       api/v2/accounts/reports#labels {format: "json"}
                               teams_api_v2_account_reports GET      /api/v2/accounts/:account_id/reports/teams(.:format)                                                        api/v2/accounts/reports#teams {format: "json"}
                       conversations_api_v2_account_reports GET      /api/v2/accounts/:account_id/reports/conversations(.:format)                                                api/v2/accounts/reports#conversations {format: "json"}
               conversations_summary_api_v2_account_reports GET      /api/v2/accounts/:account_id/reports/conversations_summary(.:format)                                        api/v2/accounts/reports#conversations_summary {format: "json"}
                conversation_traffic_api_v2_account_reports GET      /api/v2/accounts/:account_id/reports/conversation_traffic(.:format)                                         api/v2/accounts/reports#conversation_traffic {format: "json"}
                           drilldown_api_v2_account_reports GET      /api/v2/accounts/:account_id/reports/drilldown(.:format)                                                    api/v2/accounts/reports#drilldown {format: "json"}
                         bot_metrics_api_v2_account_reports GET      /api/v2/accounts/:account_id/reports/bot_metrics(.:format)                                                  api/v2/accounts/reports#bot_metrics {format: "json"}
                  inbox_label_matrix_api_v2_account_reports GET      /api/v2/accounts/:account_id/reports/inbox_label_matrix(.:format)                                           api/v2/accounts/reports#inbox_label_matrix {format: "json"}
    first_response_time_distribution_api_v2_account_reports GET      /api/v2/accounts/:account_id/reports/first_response_time_distribution(.:format)                             api/v2/accounts/reports#first_response_time_distribution {format: "json"}
             outgoing_messages_count_api_v2_account_reports GET      /api/v2/accounts/:account_id/reports/outgoing_messages_count(.:format)                                      api/v2/accounts/reports#outgoing_messages_count {format: "json"}
                                     api_v2_account_reports GET      /api/v2/accounts/:account_id/reports(.:format)                                                              api/v2/accounts/reports#index {format: "json"}
           conversation_metrics_api_v2_account_live_reports GET      /api/v2/accounts/:account_id/live_reports/conversation_metrics(.:format)                                    api/v2/accounts/live_reports#conversation_metrics {format: "json"}
   grouped_conversation_metrics_api_v2_account_live_reports GET      /api/v2/accounts/:account_id/live_reports/grouped_conversation_metrics(.:format)                            api/v2/accounts/live_reports#grouped_conversation_metrics {format: "json"}
200 reports?metric=conversations_count&type=account&since=1794140362&until=1794745162 -> ('list', 8)
404 reports/conversations?type=label&since=1794140362&until=1794745162 -> ['error']
404 summary_reports?type=inbox&since=1794140362&until=1794745162 -> 
404 reports/summary?type=inbox&since=1794140362&until=1794745162 -> ['error']
404 reports?metric=conversations_count&type=inbox&since=1794140362&until=1794745162&group_by=day -> ['error']
```

## [9] Multilingual + Captain/enterprise + contacts + mobile note

### Sun Nov 15 20:19:27 PST 2026 — Spanish + Tagalog/Bisaya messages
```
spanish_conv=8 content_stored=Hola, ¿tienen tablas de 7 pies para alquilar esta semana?
tagalog_bisaya_conv=9 content_stored=Kumusta! Naa moy 7ft longboard for rent? Gusto ko mag-surf ugma. Salamat!
contact 10 {'language': 'es'}
contact 11 {'language': 'tl'}
```
### Sun Nov 15 20:19:28 PST 2026 — Captain / enterprise / feature flags in CE
```
account_keys_sample ['settings', 'created_at', 'custom_attributes', 'domain', 'features', 'id', 'locale', 'name', 'support_email', 'status', 'cache_keys', 'latest_chatwoot_version', 'billing_provider', 'subscribed_features']
ai_related_flags {'inbound_emails': True, 'channel_email': True, 'campaigns': True, 'captain_tasks': True}
enabled_features_count 29 total 29
all_feature_keys ['agent_bots', 'agent_management', 'api_and_webhooks', 'assignment_v2', 'auto_resolve_conversations', 'automations', 'campaigns', 'canned_responses', 'captain_tasks', 'channel_email', 'channel_facebook', 'channel_instagram', 'channel_tiktok', 'channel_website', 'chatwoot_v4', 'companies', 'contact_chatwoot_support_team', 'crm', 'custom_attributes', 'help_center', 'inbound_emails', 'inbox_management', 'integrations', 'labels', 'macros', 'mobile_voice_push', 'reports', 'team_management', 'voice_recorder']
LICENSE
app
config
lib
tasks_railtie.rb
preferences_controller.rb
tasks_controller.rb
                                   captain_toolsets_install GET      /captain/toolsets/install(.:format)                                                                         redirect(302)
                         api_v1_account_captain_preferences GET      /api/v1/accounts/:account_id/captain/preferences(.:format)                                                  api/v1/accounts/captain/preferences#show {format: "json"}
                                                            PATCH    /api/v1/accounts/:account_id/captain/preferences(.:format)                                                  api/v1/accounts/captain/preferences#update {format: "json"}
                                                            PUT      /api/v1/accounts/:account_id/captain/preferences(.:format)                                                  api/v1/accounts/captain/preferences#update {format: "json"}
                playground_api_v1_account_captain_assistant POST     /api/v1/accounts/:account_id/captain/assistants/:id/playground(.:format)                                    api/v1/accounts/captain/assistants#playground {format: "json"}
                   metrics_api_v1_account_captain_assistant GET      /api/v1/accounts/:account_id/captain/assistants/:id/metrics(.:format)                                       api/v1/accounts/captain/assistants#metrics {format: "json"}
                 faq_stats_api_v1_account_captain_assistant GET      /api/v1/accounts/:account_id/captain/assistants/:id/faq_stats(.:format)                                     api/v1/accounts/captain/assistants#faq_stats {format: "json"}
                   summary_api_v1_account_captain_assistant GET      /api/v1/accounts/:account_id/captain/assistants/:id/summary(.:format)                                       api/v1/accounts/captain/assistants#summary {format: "json"}
                 drilldown_api_v1_account_captain_assistant GET      /api/v1/accounts/:account_id/captain/assistants/:id/drilldown(.:format)                                     api/v1/accounts/captain/assistants#drilldown {format: "json"}
           drilldown_api_v1_account_captain_assistant_stats GET      /api/v1/accounts/:account_id/captain/assistants/:assistant_id/stats/drilldown(.:format)                     api/v1/accounts/captain/assistant_stats#drilldown {format: "json"}
            overview_api_v1_account_captain_assistant_stats GET      /api/v1/accounts/:account_id/captain/assistants/:assistant_id/stats/overview(.:format)                      api/v1/accounts/captain/assistant_stats#overview {format: "json"}
    overview_summary_api_v1_account_captain_assistant_stats GET      /api/v1/accounts/:account_id/captain/assistants/:assistant_id/stats/overview_summary(.:format)              api/v1/accounts/captain/assistant_stats#overview_summary {format: "json"}
     resolution_flow_api_v1_account_captain_assistant_stats GET      /api/v1/accounts/:account_id/captain/assistants/:assistant_id/stats/resolution_flow(.:format)               api/v1/accounts/captain/assistant_stats#resolution_flow {format: "json"}
    resolution_trend_api_v1_account_captain_assistant_stats GET      /api/v1/accounts/:account_id/captain/assistants/:assistant_id/stats/resolution_trend(.:format)              api/v1/accounts/captain/assistant_stats#resolution_trend {format: "json"}
                    tools_api_v1_account_captain_assistants GET      /api/v1/accounts/:account_id/captain/assistants/tools(.:format)                                             api/v1/accounts/captain/assistants#tools {format: "json"}
VERSION
enterprise_check_via_const
I, [2026-11-15T12:19:37.623482 #191]  INFO -- : [rake ip_lookup:setup] IP_LOOKUP_API_KEY empty. Skipping geoip database setup
enterprise=true
custom?=false
mobile_app_note: Chatwoot mobile apps support self-hosted via custom URL; requires public HTTPS endpoint — cannot verify on localhost-only bind.
```
### Sun Nov 15 20:19:38 PST 2026 — docker stats + version
```
NAME                       MEM USAGE / LIMIT     CPU %
chatwoot-test-rails-1      509.6MiB / 15.63GiB   0.01%
chatwoot-test-sidekiq-1    525.8MiB / 15.63GiB   0.00%
chatwoot-test-redis-1      5.371MiB / 15.63GiB   0.11%
chatwoot-test-postgres-1   110.8MiB / 15.63GiB   0.04%
version=4.19.1
bot_pid=2080002
widget_pid=
dockerd_pid=2035882
```
Sun Nov 15 20:19:40 PST 2026
### Sun Nov 15 20:19:55 PST 2026 — correct summary_reports + bot_metrics + captain prefs
```
200 summary_reports/label?since=1794140395&until=1794745195 -> [{"id": 2, "name": "lead-lesson", "conversations_count": 0, "avg_resolution_time": 0, "avg_first_response_time": 0, "avg_reply_time": 0, "resolved_conversations_count": 0}, {"id": 1, "name": "lead-rental", "conversations_count": 1, "avg_resolution_time": 0, "avg_first_response_time": 0, "avg_reply_time": 0, "resolved_conversations_count": 0}, {"id"
200 summary_reports/inbox?since=1794140395&until=1794745195 -> [{"id": 1, "conversations_count": 7, "resolved_conversations_count": 0, "avg_resolution_time": null, "avg_first_response_time": null, "avg_reply_time": null}, {"id": 2, "conversations_count": 2, "resolved_conversations_count": 0, "avg_resolution_time": null, "avg_first_response_time": null, "avg_reply_time": null}, {"id": 3, "conversations_count": 
200 summary_reports/agent?since=1794140395&until=1794745195 -> [{"id": 3, "conversations_count": 0, "resolved_conversations_count": 0, "avg_resolution_time": null, "avg_first_response_time": null, "avg_reply_time": null}]
200 reports/labels?since=1794140395&until=1794745195 -> 200 reports/inboxes?since=1794140395&until=1794745195 -> 200 reports/agents?since=1794140395&until=1794745195 -> 500 reports/bot_summary?since=1794140395&until=1794745195 -> {"status": 500, "error": "Internal Server Error"}
200 reports/bot_metrics?since=1794140395&until=1794745195 -> {"conversation_count": 7, "message_count": 4, "resolution_rate": 0, "handoff_rate": 14}
captain_prefs_http=200
captain_prefs {'providers': {'openai': {'display_name': 'OpenAI'}, 'anthropic': {'display_name': 'Anthropic'}, 'gemini': {'display_name': 'Gemini'}}, 'models': {'gpt-5.1': {'provider': 'openai', 'display_name': 'GPT-5.1', 'credit_multiplier': 2}, 'gpt-5-mini': {'provider': 'openai', 'display_name': 'GPT-5 Mini', 'credit_multiplier': 1}, 'gpt-5-nano': {'provider': 'openai', 'display_name': 'GPT-5 Nano', 'credit_multiplier': 1}, 'gpt-5.2': {'provider': 'openai', 'display_name': 'GPT-5.2', 'credit_multiplier': 3}, 'gpt-6-luna': {'provider': 'openai', 'display_name': 'GPT-6 Luna', 'credit_multiplier': 1, 'reasoning_effort': 'none', 'temperature': True}, 'gpt-6.1-sol': {'provider': 'openai', 'display_name': 'GPT-6.1 Sol', 'credit_multiplier': 2}, 'claude-haiku-4.5': {'provider': 'anthropic', 'display_name': 'Claude Haiku 4.5', 'coming_soon': True, 'credit_multiplier': 2}, 'claude-sonnet-4.5': {'provider': 'anthropic', 'display_name': 'Claude Sonnet 4.5', 'coming_soon': True, 'credit_multiplier': 3}, 'gemini-3-flash': {'provider': 'gemini', 'display_name': 'Gemini 3 Flash', 'coming_soon': True, 'credit_multiplier': 1}, 'gemini-3-pro': {'provider': 'gemini', 'display_name': 'Gemini 3 Pro', 'coming_soon': True, 'credit_multiplier': 3}, 'gpt-transcribe': {'provider': 'openai', 'display_name': 'GPT Transcribe', 'credit_multiplier': 1}, 'gpt-audio-1.5': {'provider': 'openai', 'display_name': 'GPT-Audio 1.5', 'credit_multiplier': 1}, 'text-embedding-3-small': {'provider': 'openai', 'display_name': 'Text Embedding 3 Small', 'credit_multiplier': 1}}, 'features': {'editor': {'models': [{'id': 'gpt-6-luna', 'display_name': 'GPT-6 Luna', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5-mini', 'display_name': 'GPT-5 Mini', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5.1', 'display_name': 'GPT-5.1', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 2}, {'id': 'gpt-5.2', 'display_name': 'GPT-5.2', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 3}, {'id': 'claude-haiku-4.5', 'display_name': 'Claude Haiku 4.5', 'provider': 'anthropic', 'coming_soon': True, 'credit_multiplier': 2}, {'id': 'gemini-3-flash', 'display_name': 'Gemini 3 Flash', 'provider': 'gemini', 'coming_soon': True, 'credit_multiplier': 1}, {'id': 'gemini-3-pro', 'display_name': 'Gemini 3 Pro', 'provider': 'gemini', 'coming_soon': True, 'credit_multiplier': 3}], 'default': 'gpt-6-luna', 'enabled': False, 'model': 'gpt-6-luna', 'selected': 'gpt-6-luna', 'provider': 'openai', 'source': 'default'}, 'assistant': {'models': [{'id': 'gpt-6-luna', 'display_name': 'GPT-6 Luna', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5-mini', 'display_name': 'GPT-5 Mini', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5.1', 'display_name': 'GPT-5.1', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 2}, {'id': 'gpt-5.2', 'display_name': 'GPT-5.2', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 3}, {'id': 'claude-haiku-4.5', 'display_name': 'Claude Haiku 4.5', 'provider': 'anthropic', 'coming_soon': True, 'credit_multiplier': 2}, {'id': 'claude-sonnet-4.5', 'display_name': 'Claude Sonnet 4.5', 'provider': 'anthropic', 'coming_soon': True, 'credit_multiplier': 3}, {'id': 'gemini-3-flash', 'display_name': 'Gemini 3 Flash', 'provider': 'gemini', 'coming_soon': True, 'credit_multiplier': 1}, {'id': 'gemini-3-pro', 'display_name': 'Gemini 3 Pro', 'provider': 'gemini', 'coming_soon': True, 'credit_multiplier': 3}], 'default': 'gpt-6-luna', 'enabled': False, 'model': 'gpt-6-luna', 'selected': 'gpt-6-luna', 'provider': 'openai', 'source': 'default'}, 'copilot': {'models': [{'id': 'gpt-6-luna', 'display_name': 'GPT-6 Luna', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5-mini', 'display_name': 'GPT-5 Mini', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5.1', 'display_name': 'GPT-5.1', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 2}, {'id': 'gpt-5.2', 'display_name': 'GPT-5.2', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 3}, {'id': 'claude-haiku-4.5', 'display_name': 'Claude Haiku 4.5', 'provider': 'anthropic', 'coming_soon': True, 'credit_multiplier': 2}, {'id': 'claude-sonnet-4.5', 'display_name': 'Claude Sonnet 4.5', 'provider': 'anthropic', 'coming_soon': True, 'credit_multiplier': 3}, {'id': 'gemini-3-flash', 'display_name': 'Gemini 3 Flash', 'provider': 'gemini', 'coming_soon': True, 'credit_multiplier': 1}, {'id': 'gemini-3-pro', 'display_name': 'Gemini 3 Pro', 'provider': 'gemini', 'coming_soon': True, 'credit_multiplier': 3}], 'default': 'gpt-5.2', 'enabled': False, 'model': 'gpt-5.2', 'selected': 'gpt-5.2', 'provider': 'openai', 'source': 'default'}, 'document_faq_generation': {'models': [{'id': 'gpt-6-luna', 'display_name': 'GPT-6 Luna', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5-mini', 'display_name': 'GPT-5 Mini', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5.1', 'display_name': 'GPT-5.1', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 2}, {'id': 'gpt-5.2', 'display_name': 'GPT-5.2', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 3}, {'id': 'claude-haiku-4.5', 'display_name': 'Claude Haiku 4.5', 'provider': 'anthropic', 'coming_soon': True, 'credit_multiplier': 2}, {'id': 'claude-sonnet-4.5', 'display_name': 'Claude Sonnet 4.5', 'provider': 'anthropic', 'coming_soon': True, 'credit_multiplier': 3}, {'id': 'gemini-3-flash', 'display_name': 'Gemini 3 Flash', 'provider': 'gemini', 'coming_soon': True, 'credit_multiplier': 1}, {'id': 'gemini-3-pro', 'display_name': 'Gemini 3 Pro', 'provider': 'gemini', 'coming_soon': True, 'credit_multiplier': 3}], 'default': 'gpt-6-luna', 'enabled': False, 'model': 'gpt-6-luna', 'selected': 'gpt-6-luna', 'provider': 'openai', 'source': 'default'}, 'conversation_faq_generation': {'models': [{'id': 'gpt-6-luna', 'display_name': 'GPT-6 Luna', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5-mini', 'display_name': 'GPT-5 Mini', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5.1', 'display_name': 'GPT-5.1', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 2}, {'id': 'gpt-5.2', 'display_name': 'GPT-5.2', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 3}, {'id': 'claude-haiku-4.5', 'display_name': 'Claude Haiku 4.5', 'provider': 'anthropic', 'coming_soon': True, 'credit_multiplier': 2}, {'id': 'claude-sonnet-4.5', 'display_name': 'Claude Sonnet 4.5', 'provider': 'anthropic', 'coming_soon': True, 'credit_multiplier': 3}, {'id': 'gemini-3-flash', 'display_name': 'Gemini 3 Flash', 'provider': 'gemini', 'coming_soon': True, 'credit_multiplier': 1}, {'id': 'gemini-3-pro', 'display_name': 'Gemini 3 Pro', 'provider': 'gemini', 'coming_soon': True, 'credit_multiplier': 3}], 'default': 'gpt-5.2', 'enabled': False, 'model': 'gpt-5.2', 'selected': 'gpt-5.2', 'provider': 'openai', 'source': 'default'}, 'conversation_faq_matching': {'models': [{'id': 'gpt-6-luna', 'display_name': 'GPT-6 Luna', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5-mini', 'display_name': 'GPT-5 Mini', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5.1', 'display_name': 'GPT-5.1', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 2}, {'id': 'gpt-5.2', 'display_name': 'GPT-5.2', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 3}, {'id': 'claude-haiku-4.5', 'display_name': 'Claude Haiku 4.5', 'provider': 'anthropic', 'coming_soon': True, 'credit_multiplier': 2}, {'id': 'claude-sonnet-4.5', 'display_name': 'Claude Sonnet 4.5', 'provider': 'anthropic', 'coming_soon': True, 'credit_multiplier': 3}, {'id': 'gemini-3-flash', 'display_name': 'Gemini 3 Flash', 'provider': 'gemini', 'coming_soon': True, 'credit_multiplier': 1}, {'id': 'gemini-3-pro', 'display_name': 'Gemini 3 Pro', 'provider': 'gemini', 'coming_soon': True, 'credit_multiplier': 3}], 'default': 'gpt-6-luna', 'enabled': False, 'model': 'gpt-6-luna', 'selected': 'gpt-6-luna', 'provider': 'openai', 'source': 'default'}, 'pdf_faq_generation': {'models': [{'id': 'gpt-6-luna', 'display_name': 'GPT-6 Luna', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5-mini', 'display_name': 'GPT-5 Mini', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5.1', 'display_name': 'GPT-5.1', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 2}, {'id': 'gpt-5.2', 'display_name': 'GPT-5.2', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 3}], 'default': 'gpt-6-luna', 'enabled': False, 'model': 'gpt-6-luna', 'selected': 'gpt-6-luna', 'provider': 'openai', 'source': 'default'}, 'help_center_article_generation': {'models': [{'id': 'gpt-6-luna', 'display_name': 'GPT-6 Luna', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5-mini', 'display_name': 'GPT-5 Mini', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5.1', 'display_name': 'GPT-5.1', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 2}, {'id': 'gpt-5.2', 'display_name': 'GPT-5.2', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 3}, {'id': 'claude-haiku-4.5', 'display_name': 'Claude Haiku 4.5', 'provider': 'anthropic', 'coming_soon': True, 'credit_multiplier': 2}, {'id': 'claude-sonnet-4.5', 'display_name': 'Claude Sonnet 4.5', 'provider': 'anthropic', 'coming_soon': True, 'credit_multiplier': 3}, {'id': 'gemini-3-flash', 'display_name': 'Gemini 3 Flash', 'provider': 'gemini', 'coming_soon': True, 'credit_multiplier': 1}, {'id': 'gemini-3-pro', 'display_name': 'Gemini 3 Pro', 'provider': 'gemini', 'coming_soon': True, 'credit_multiplier': 3}], 'default': 'gpt-5.2', 'enabled': False, 'model': 'gpt-5.2', 'selected': 'gpt-5.2', 'provider': 'openai', 'source': 'default'}, 'onboarding_content_generation': {'models': [{'id': 'gpt-6-luna', 'display_name': 'GPT-6 Luna', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5-mini', 'display_name': 'GPT-5 Mini', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5.1', 'display_name': 'GPT-5.1', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 2}, {'id': 'gpt-5.2', 'display_name': 'GPT-5.2', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 3}], 'default': 'gpt-6-luna', 'enabled': False, 'model': 'gpt-6-luna', 'selected': 'gpt-6-luna', 'provider': 'openai', 'source': 'default'}, 'help_center_query_translation': {'models': [{'id': 'gpt-6-luna', 'display_name': 'GPT-6 Luna', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5-mini', 'display_name': 'GPT-5 Mini', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}], 'default': 'gpt-6-luna', 'enabled': False, 'model': 'gpt-6-luna', 'selected': 'gpt-6-luna', 'provider': 'openai', 'source': 'default'}, 'message_translation': {'models': [{'id': 'gpt-6-luna', 'display_name': 'GPT-6 Luna', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-6.1-sol', 'display_name': 'GPT-6.1 Sol', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 2}, {'id': 'gpt-5.2', 'display_name': 'GPT-5.2', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 3}, {'id': 'gpt-5-mini', 'display_name': 'GPT-5 Mini', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}], 'default': 'gpt-6-luna', 'enabled': False, 'model': 'gpt-6-luna', 'selected': 'gpt-6-luna', 'provider': 'openai', 'source': 'default'}, 'language_detection': {'models': [{'id': 'gpt-5-mini', 'display_name': 'GPT-5 Mini', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}, {'id': 'gpt-5-nano', 'display_name': 'GPT-5 Nano', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}], 'default': 'gpt-5-mini', 'enabled': False, 'model': 'gpt-5-mini', 'selected': 'gpt-5-mini', 'provider': 'openai', 'source': 'default'}, 'audio_transcription': {'models': [{'id': 'gpt-transcribe', 'display_name': 'GPT Transcribe', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}], 'default': 'gpt-transcribe', 'enabled': False, 'model': 'gpt-transcribe', 'selected': 'gpt-transcribe', 'provider': 'openai', 'source': 'default'}, 'call_announcement': {'models': [{'id': 'gpt-audio-1.5', 'display_name': 'GPT-Audio 1.5', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}], 'default': 'gpt-audio-1.5', 'enabled': False, 'model': 'gpt-audio-1.5', 'selected': 'gpt-audio-1.5', 'provider': 'openai', 'source': 'default'}, 'help_center_search': {'models': [{'id': 'text-embedding-3-small', 'display_name': 'Text Embedding 3 Small', 'provider': 'openai', 'coming_soon': None, 'credit_multiplier': 1}], 'default': 'text-embedding-3-small', 'enabled': False, 'model': 'text-embedding-3-small', 'selected': 'text-embedding-3-small', 'provider': 'openai', 'source': 'default'}}}
captain_assistants_http=200
assistants {'payload': [], 'meta': {'total_count': 0, 'page': 1}}
widget_pid=2072866 bot_pid=2080002 dockerd_pid=2035888
```
Sun Nov 15 20:19:55 PST 2026

## [10] Finish note
### restore after accidental compose down during summary write
```
stack restored with docker compose -p chatwoot-test up -d; agent_bot re-linked; listeners still pids 2072866/2080002; dockerd 2035888
SAFE_FETCH_ALLOW_PRIVATE_NETWORK=true still set; rails http 200
```

