---
title: "MyLifeBits: A Personal Database for Everything"
authors: ["Jim Gemmell", "Gordon Bell", "Roger Lueder"]
year: 2006
source_file: "raw/gemmell-bell-lueder-2006-mylifebits.pdf"
source_text: "raw/gemmell-bell-lueder-2006-mylifebits.md"
source_url: "https://www.dourish.com/classes/readings/Gemmell-MyLifeBits.pdf"
type: "paper"
source_type: paper
tags: ["lifelogging", "memex", "personal-information-management", "sensecam", "database", "total-recall"]
processed_date: "2026-12-08"
fidelity: full-text
category: extended-and-machine-memory
memory_dimensions: [extended, machine, autobiographical, episodic, lifelogging, total-recall]
timescale: [lifetime]
scale: [individual, artificial]
access: open-access
content: full-text
sha256: "8bdeaa93125a6ffbf29dc8a0f07a1c9c89b7fe6525c9be092e8b9f569977ef92"
related: ["Vannevar Bush - As We May Think (memex)", "Gordon Bell & Jim Gemmell - Total Recall / Your Life, Uploaded (2009)", "SenseCam", "Ted Chiang - The Truth of Fact, the Truth of Feeling", "Black Mirror - The Entire History of You"]
---

## Abstract

Abstract (synthesized — no explicit abstract in source; the article's standfirst reads "Developing a platform for recording, storing, and accessing a personal lifetime archive."). Gemmell, Bell and Lueder (Communications of the ACM 49(1):88–95, January 2006) report five years of progress, insights and surprises from an effort to digitise and store all of Gordon Bell's information. Starting from scanned papers in a file system, the project evolved into MyLifeBits, an SQL Server–based platform that holds documents, email, web pages, calls, photos, media and sensor data as typed items with metadata, links and annotations, explicitly modelled on Bush's memex and associative trails. They describe the capture and viewing tools, report that a terabyte appears adequate for a lifetime of non-video content, and discuss lessons on metadata, classification, automatic capture and the value of a "surrogate memory".

## Summary

**Background and scale.** Building on Bell's 2001 "A Personal Digital Store", the aim was to encode and store all of one person's information and eliminate paper as permanent storage. Bell's non-video content grew at roughly 0.5 GB/month. As of November 2005 the store held about 245,000 items totalling ~107.6 GB (video 61.3 GB, audio 12.2 GB, pictures 8.8 GB, web pages 5.7 GB, ~97,000 emails, ~250,000 scanned pages as TIFF/PDF). Absent video, a terabyte seems adequate for a lifetime; with video or speculative recording (a brief TV-recording trial produced nearly 2 TB) needs grow sharply.

**From folders to a database.** The original file system with ~30,000 named items in ~1,500 folders became unwieldy then "overwhelming". From late 2001 the team built MyLifeBits around a SQL Server database supporting 25 item types, each with about 20 common attributes plus type-specific tables.

**Memex as blueprint.** The authors adopt Bush's critique of artificial indexing and his "web of trails". Items are linked implicitly by time, or explicitly by typed links (e.g. "person in photo", "comment"); folders are replaced by "collections" forming a directed acyclic graph so any item can sit in many collections. Search is treated as the most critical requirement, with metadata (time, place, author, comments) a key part of recall.

**Capture and tools.** NTFS files and Outlook stores are monitored and indexed for full text; the system captures every web page visited, IM sessions, phone calls, meetings, radio and TV usage, and a GUI logger records mouse and keyboard activity. GPS tracks are time-joined to photos (map trip replay); photos linked to calendar events make a photo diary; the shell offers list, thumbnail and timeline views with pivoting on metadata and links; text and voice annotation; SenseCam passive photos (thousands a day) and a BodyMedia armband (steps, heart rate, calories).

**Experience and observations.**
- A surrogate memory "creates a freeing, uplifting, and secure feeling"; the authors keep everything and regret not capturing more. Losing four months of captured web pages to a disk failure was felt as "a severe emotional blow".
- More capture means more correlation and more "memory hooks" (e.g. finding a document via a GPS trail from the day it was edited).
- The collection is too large to remember or ever search, so the screensaver became a "killer app" that resurfaces photos and video and invites family comments and ratings.
- Full-text search alone is not enough; hierarchy and metadata still matter, but users cannot be expected to be filing clerks, so the authors pursue shared downloadable classifications (e.g. a document-type taxonomy of several hundred entries) and more automatic metadata — time is "probably the most important attribute".
- Missing e-versions of books read is called possibly MyLifeBits' greatest weakness.

**Limitations and open issues.** Lifetime capture raises legal and societal questions outside the paper's scope, and it is unclear whether total capture will always be desired or allowed.

**Conclusion.** The next era of personal computing is a "transaction processing system" recording virtually everything in a life at meaningful resolution; MyLifeBits is offered as a research platform and benchmark for that future PC.

**Why it matters for the Atlas.** The most serious attempt to build Bush's memex for one real person, and the empirical precursor of lifelogging and AI "personal memory" products; its counterpoint is Chiang's Remem.

## Citations

1. Bell, G. A personal digital store. Commun. ACM 44, 1 (Jan. 2001), 86–91.
2. Boardman, R. Workspaces that work: Towards unified personal information management. In Proceedings of HCI2002, People and Computers XVI—Memorable Yet Invisible. Volume 2, 216–7, London, 2002.
3. Bush, V. As we may think. The Atlantic Monthly 176, 1 (July 1945), 101–108.
4. Cheng, W., Golubchik, L. and Kay, D. Total recall: Are privacy changes inevitable? In Proceedings of The First ACM Workshop on Continuous Archival and Retrieval of Personal Experiences (CARPE '04) (Oct. 15, 2004, New York), 86–92.
5. Gemmell, J., Williams, L., Wood, K., Bell, G., and Lueder, R. Passive capture and ensuing issues for a personal lifetime store. In Proceedings of The First ACM Workshop on Continuous Archival and Retrieval of Personal Experiences (CARPE '04), (Oct. 15, 2004, New York), 48–55.
