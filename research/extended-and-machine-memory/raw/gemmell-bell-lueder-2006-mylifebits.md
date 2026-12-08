---
title: "MyLifeBits: A Personal Database for Everything"
authors: ["Jim Gemmell", "Gordon Bell", "Roger Lueder"]
year: 2006
source_url: "https://www.dourish.com/classes/readings/Gemmell-MyLifeBits.pdf"
source_type: paper
category: extended-and-machine-memory
memory_dimensions: [extended, machine, autobiographical, episodic, lifelogging, total-recall]
timescale: [lifetime]
scale: [individual, artificial]
access: open-access
content: full-text
retrieved: 2026-12-08
sha256: "8bdeaa93125a6ffbf29dc8a0f07a1c9c89b7fe6525c9be092e8b9f569977ef92"
related: ["Vannevar Bush - As We May Think (memex)", "Gordon Bell & Jim Gemmell - Total Recall / Your Life, Uploaded (2009)", "SenseCam", "Ted Chiang - The Truth of Fact, the Truth of Feeling", "Black Mirror - The Entire History of You"]
---

## Why it belongs in the Atlas

MyLifeBits was the most serious attempt to build Bush's memex for one real person. Microsoft Research pioneer Gordon Bell scanned his papers and recorded his email, phone calls, web pages, photographs (including passive SenseCam shots) and media into a single SQL database. This paper reports five years of progress, insights and surprises. Storage turned out to be the easy part, since a terabyte holds a lifetime without video. Folders failed as the collection grew, and the team moved to a database of typed links and annotations explicitly modelled on Bush's associative trails. It is the empirical precursor of today's lifelogging and AI "personal memory" products.

Citation: *Communications of the ACM* 49(1):88-95, January 2006 (also Microsoft Research technical report MSR-TR-2006-23). The PDF is a course-reading copy of the CACM article hosted on Paul Dourish's (UC Irvine) teaching site. The project page is at https://www.microsoft.com/en-us/research/project/mylifebits/. Two-column layout means the extracted text interleaves columns in places.

## Full text

                                                             A PE
                                                               for




88   January 2006/Vol. 49, No. 1 COMMUNICATIONS OF THE ACM
                        MyLifeBits:
RSONAL DATABASE
EVERYTHING              Developing a platform for recording, storing,
                        and accessing a personal lifetime archive.

 By Jim Gemmell, Gordon Bell, and Roger LuederB Y J A I M E T E E -
                       VAN, WILLIAM JONES, AND
                        The January 2001 Communications article [1] “A Personal
                 BENJAMIN B. BEDERSON, GUEST EDITORS
                        Digital Store” described our efforts to encode, store, and
                        allow easy access to all of a person’s information for per-
                        sonal and professional use [1]. The goals included under-
                        standing the effort to digitize a lifetime of legacy content
                        and the elimination of paper as a permanent storage
                        medium. We used Gordon Bell’s document archive as well
                        as his current activities as a vehicle for this research. It was
                        presumed that an emerging terabyte disk would hold a
                        lifetime of accumulated information of a moderately
                        active professional person. This article describes the proj-
                        ect’s progress, insights, and surprises over the last five
                        years. From the original plan of simply storing files of
                        scanned papers, we evolved a concept of what the PC of
                        the future should look like as we developed the SQL-
                        based MyLifeBits platform.
                        Illustration by Jean-François Podevin




                                              COMMUNICATIONS OF THE ACM January 2006/Vol. 49, No. 1   89
     S
                ince 2000, 40GB disks at $10/GB have items in multiple ways, and to test different ways to
                been replaced by 500GB disks at less organize and classify information.
                than $1/GB, with terabyte drives                               Faced with these challenges, the focus shifted from
                expected to arrive by 2008. While disk capture to the development of a software platform to
                capacity was expanding, so was Bell’s make the captured material manageable and useful.
                digitized life. His non-video content The new project that began in late 2001 was dubbed
grew at a rate of approximately 0.5 GB/month, but in MyLifeBits.1 We hoped to substantially improve the
a nonlinear fashion. Email messages grew larger as ability to organize, search, comment, and utilize con-
attachments became more common, and digital pho- tent. We also wanted to obtain a single database in
tos took more space each time a new camera with contrast to the many data “islands” being created
more megapixels was purchased (2 MPixels in 2000; including mail, contacts, meetings, finances, health
5 MPixels in 2005). His experienceJan.  hasBellbeen     consis- records, photos, and other items. Frustration with the
                                                     table
tent with the idea that, absent video, a terabyte still file system led to testing the suitability of databases
seems adequate for lifetime stor-                                                                    for personal storage, and ulti-
age, as a terabyte can hold more           Item type               Number                 Size (GB)  mately into research about next-
than 1GB/month for the dura-               Video                       1,303                  61.3   generation storage systems.
tion of an 80-year life assuming           Audio                       5,083                  12.2
only modest storage for what is            Pictures                  43,812                     8.8  MEMEX AS A BLUEPRINT
seen and heard (see the table here         Tiff                        3,832                    7.9  For inspiration, we looked back
for the file formats contained in          Web pages                 70,918                     5.7  on Vannevar Bush’s 1945 article
Bell’s store).                             PDF                         3,527                    4.9  “As We May Think” [3]. Bush
   However, changing user pat-             PPT                         1,815                    4.5  had a strong grasp of American
terns could invalidate this                Doc and RTF               13,764                     1.2  science and technology, having
                                           Other                       5,046                    0.9
assumption. We now record                                                                            been director of the U.S. Office
                                           Email text                97,271                     0.3
things speculatively—recording                                                                       of Scientific Research and Devel-
                                                                    245,371
what we might want to see later. * TiffTotal                                                 107.6
                                             and PDF hold about 250,000 pages as single and multiple
                                                                                                     opment throughout World War
Additionally, our effort to “cap-        document files                                              II, where he “coordinated the
ture everything” moved beyond legacy content like Gordon Bell’s                                      activities of American scientists
                                                                         content formats circa
paper, photos, and video, into a second phase that November 2005.                                    in the application of science to
included real-time capture of conversations,          Bellmeet-table 1 (1/06)                        warfare.” Two years before the
ings, sensor readings, health monitors, and computer invention of the computer and transistor he asserted
activity. In the future, we may start taking 1,000 pho- that “instruments are at hand which, if properly
tos a day (as is now feasible with SenseCams [5]), or developed, will give man access to and command
storing all meetings and conversations, or storing over the inherited knowledge of the ages.” His 60-
photos in raw rather compressed form. Inclusion of year-old article is a prophetic blueprint that includes
video can easily exceed 1GB per month or even a day. the computer, low-cost library storage occupying a
Indeed, in a brief experiment recording television small amount of space, commerce with automatic
programs that might be watched we quickly acquired inventory control and billing, fast communication,
nearly 2TB of material. We now believe a terabyte speech interfaces, and a hypertext-linked cyberspace.
will hold a lifetime at 20th century resolutions and Our interest is in his all-inclusive, personal informa-
quantities, but speculate that 21st century users may tion system, which he called “Memex.”
expect to record their lives more extensively and in                           Bush posited the Memex as “a device in which an
higher fidelity—and may drive a market for much individual stores all his books, records, and commu-
greater storage.                                                          nications, and which is mechanized so that it may be
   The original project avoided the use of a database, consulted with exceeding speed and flexibility. It is an
using only a file system with careful naming of files enlarged intimate supplement to his memory.” The
and judicious use of folders and shortcuts. However, Memex was to be built into a desk with a keyboard,
as the collection grew the use of files in folders went microphone, and display surfaces. Its interface could
from unwieldy to overwhelming. In 2000, search copy photos or papers, or could be written on. How-
tools were cumbersome. Current desktop search tools ever, “most of the Memex contents are purchased on
are vastly superior, but they still work in terms of files microfilm ready for insertion.”
and folders. We wanted more powerful capabilities,
such as access by metadata including written and spo- 1The initial project had been called CyberAll, a name that was discovered to already be
ken comments about items, the ability to organize held by United Services International.

90      January 2006/Vol. 49, No. 1 COMMUNICATIONS OF THE ACM
   In a typical use scenario, the user “moves about and was by a certain artist, or that a photo was taken at a
observes, he photographs and comments. Time is certain place. Holding and linking all these items is
automatically recorded to tie the two records together. exactly what databases do.
If he goes into the field, he may be connected by radio                MyLifeBits has at its heart a SQL Server database
to his recorder. As he ponders over his notes in the that can store content and metadata for a variety of
evening, he again talks his comments into the record” item types, including contacts, documents, email,
using speech-to-text. With a walnut-sized, forehead- events, photos, music, and video (see Figure 1). Cur-
mounted camera, the user “moves about…every time rently, our database supports 25 item types. Each item
he looks at something worthy of the record, he trips has about 20 common attributes. Additionally, each
the shutter and in it goes…”.                                       has a database table. For example, contacts have an
   Bush wanted to improve on the
experience of physical libraries,
                                                                                      Import files
but realized that the problem
                                            GPS import
“goes deeper than a lag in the              and Map display                   VIBE GUI           MyLifeBits
                                                                                                                  Text
                                                                              logging            Shell
adoption of mechanisms by                                     SenseCam                                            annotation
                                                                                                                  tool
libraries, or a lack of development                                                                                            Voice
                                                                                                                               annotation
of devices for their use. Our inep-         Screen saver                                                                       tool
titude in getting at the record is
largely caused by the artificiality of
                                                                                                                   Browser
systems of indexing.” An item can             NTFS file
                                              sync                                                                 tool
only be in one place, and to find it
“one has to have rules as to which                                                    MyLifeBits                                   IM capture
                                                                                      database                      MAPI
path will locate it, and the rules                Radio
                                                  capture                                                           interface
are cumbersome. Having found                      and EPG
                                                                                                                     Outlook
one item, moreover, one has to                        PocketRadio
                                                                         TV capture                                  interface
                                                                         tool
emerge from the system and re-                        player
                                                                                                     Telephone
                                                                                                                                       Legacy
                                                                                                                                       email client
enter on a new path.” Bush                                                                           capture tool
                                                                                   TV EPG
pointed out that the “human                                                        download tool
mind does not work that way. It
operates by association. With one
item in its grasp, it snaps instantly Figure 1. The MyLifeBits additional 62 attributes, including email address and
to the next that is suggested by the       platform store and date of birth.
                                                     the suite of
association of thought, in accor- capture/display tools.                  Bellcan
                                                                       Items       figbe1 linked
                                                                                            (1/06)together implicitly using time
dance with some intricate web of                                    to “tie” them together as Bush suggested; or explicitly
trails carried by the cells of the                                  linked with typed links such as a “person in photo”
brain.” He suggested that items in Memex could like- link between a contact and a photo, or a “comment”
wise be organized in trails. Bush’s idea of a “web of link between a voice comment and a document. With
trails” is often credited as inspiration for the World linking, the traditional folder (directory) tree can be
Wide Web. However, Memex was a personal device, replaced using our more general “collections” function
akin to the PC.                                                     based on using a directed acyclic graph (DAG). Any
                                                                    object (including a collection) may be filed in any
MYLIFEBITS SOFTWARE                                                 number of parent collections.
Memex, with links and comments holding a central




                                                                               M
role, served as our blueprint for MyLifeBits. Faced                                                     etadata and linking are nicely
with folders full of documents, messages, phone                                                         illustrated by their use with
calls, photos, and music files, with inherent or                                                        photos. We expect future
potential metadata such as author, camera, com-                                                         cameras (including cell
ments, location, and time, we needed a framework                                                        phones) will automatically
to hold and link all of these objects in the web-like                                                   label every photo with time
and almost arbitrary fashion that Bush described. and place using embedded location hardware. Thus a
We deemed search to be the most critical require- photo can be recalled by a label, when or where taken,
ment. Furthermore, we realized metadata is often a subject, and so forth. Eventually, we expect software
key part of user recall, for example, that an email to analyze a photo’s content to create additional meta-
message was sent during a certain year, that a song data. At present, our software allows photos to be

                                                                                    COMMUNICATIONS OF THE ACM January 2006/Vol. 49, No. 1     91
                                                                 located by dragging and dropping onto a
                                                                 map to link a location with a photo. Simi-
                                                                 larly, a “person in photo” link can be used
                                                                 to manually connect a photo and contact.
                                                                 Alternatively, a common timestamp
                                                                 implicitly “ties” the time a photo was taken
                                                                 with a person’s GPS recorder location to
                                                                 create location metadata. Figure 2a shows
                                                                 an animated trip log with photos and GPS
                                                                 locations marked on a map. Photos may
                                                                 also be linked to calendar events to indi-
                                                                 cate a photo of the event, turning the cal-
                                                                 endar into a photo diary as in Figure 2b.




                                                                    O
                                                                                       nce everything is in a
                                                                                       database, the project
                                                                                       becomes a quest for
                                                                                       useful tools to orga-
                                                                                       nize, associate meta-
                                                                                       data, access, and
a
                                                                 report about the information. Figure 1
                                                                 shows the functions we have built to date
                                                                 around the MyLifeBits database. In order
                                                                 to support legacy applications, NTFS files
                                                                 and Outlook email stores are monitored
                                                                 and their metadata integrated into the
                                                                 database, including the text of each item to
                                                                 enable full-text search. The system cap-
                                                                 tures every Web page visited, all Instant
                                                                 Message chat sessions, all telephone con-
                                                                 versations, as well as meetings, radio, and
                                                                 television program usage as shown in Fig-
                                                                 ure 1. A GUI logger records all mouse and
                                                                 keyboard activity (see Figure 2c). This log
                                                                 can reveal the significance of an item based
                                                                 on use, or can reveal insight into how one
                                                                 spends time with the computer. Office
b
                                                                 audio/video recording is our most recent
                                                                 capture application.
                                                                    The MyLifeBits shell is the main user
                                                                 interface. It allows queries to be viewed as
                                                                 a list, variable-sized thumbnails, and a
                                                                 timeline. The user interface enables refine-
                                                                 ment or pivoting according to metadata
                                                                 and links, as we will describe, and provides
                                                                 for the creation of text and voice com-
                                                                 ments. For example, any number of
                                                                 selected items may be commented on with
                                                                 Figure 2a. Map interface: pink dots for GPS points,
                                                                 red dots for photos, and a blue line used in animated
                                                                 trip replay.
                                                                 Figure 2b. A calendar becomes a photo diary when
                                                                 photos are linked to events.
                                                                 Figure 2c. GUI activity log on an hourly or daily basis
c                                                                (courtesy of George Robertson).



    92   January 2006/Vol. 49, No. 1 COMMUNICATIONS OF THE ACM
a simple button or right click operation (comments         to be included at virtually no cost. For example, in the
may be text, voice, or any file). Similarly, these items   future, no real or artificial intelligence will need to
can be assigned to collections. The screensaver dis-       determine the metadata for your dental bills; instead,
plays random photos and video segments, and gives          the software that generates the e-bill will embed the
the user an opportunity to comment and rate items.         metadata (including that it is a dental bill, who it is
Simple authoring tools create side-by-side timelines       from, the total, and other such information).
and HTML-based slide shows with audio.                         While some people speculate that we keep too
                                                           much, we are actually frustrated that cost or copyright
EXPERIENCE AND OBSERVATIONS                                gets in the way of keeping absolutely everything that
Having a surrogate memory creates a freeing, uplift-       could be useful. The lack of an electronic version of
ing, and secure feeling—similar to having an assis-        every book we read is possibly MyLifeBits’ greatest
tant with a perfect memory. Since we can’t predict         weakness. This is not because we want to read the
when an old bill, conference announcement page,            books using a computer screen. Rather, we want the
attendee list, or business card                                                     computer to “read” the book
will be required, the easiest                                                       and help us recall things in it.
and safest thing is to simply                                                       In principle, we could have
keep it all. Our only store,
including financial and legal
                                    HAVING a surrogate                              scanned our books, but since
                                                                                    scanning costs are declining
documents such as bills, con-       memory CREATES A                                and there is some likelihood
tracts, pay stubs, trusts, and                                                      for their future availability, the
wills is electronic. Stock cer-    FREEING, UPLIFTING,                              decision was to not bother.
tificates are the only retained                                                        We have observed the more
paper.                                 AND SECURE                                   that is captured, the more cor-
    Part of feeling secure is        FEELING—similar                                relation is possible to help find
knowing that capture is                                                             things. For example, suppose
increasingly automatic. While       to having an assistant                          you want to refer to a docu-
browser Web capture at first                                                        ment but cannot think of any-
struck us as somewhat trivial,     with a perfect memory.                           thing about it—but you recall
this is an essential feature that
has changed our behavior. The
failure of one author’s hard
                                                      h                             viewing it when visiting
                                                                                    Boston last year. A GPS trail
                                                                                    entry can then be selected, and
drive that resulted in losing four months of captured      a search performed for all events from the same day,
Web pages was a severe emotional blow—perhaps like         where the entry for editing the document along with
having one’s memories taken away. Even months later,       its name appears. We could multiply examples of this
he searches for information expected to be in the Web      sort—perhaps you recall it was a hot day; perhaps you
archive, only to realize it was lost. We routinely visit   remember an appointment on your calendar; perhaps
pages just to ensure having a copy. Undoubtedly, our       you recall having a lot of windows open on your desk-
progeny will wonder why we were there. Our corpo-          top. The more the system logs, the better the chance
rate intranet is an important information source that      of having the “memory hook” that will help you find
includes forms, documents, and presentations ranging       what you seek. We never regret capturing; but we
from health insurance to product specifications. As        often regret not capturing more. Storage space is
many internal sites are changing and transitory, hav-      essentially free and we can always add software to fil-
ing a personal copy is essential.                          ter out less interesting items.
    The good news is that more and more content is             Some of the actual queries resulting from storing
being “born digital” without the need for scanning.        everything and being able to pivot or correlate using
We expect that soon all information will arrive digi-      various metadata attributes include: finding the title
tally, including bills, correspondence, financial state-   of a book from an email message, invoice, or recipi-
ments, music, and photos. Articles in professional         ent’s thank you; retrieving Web pages for a reference
journals, newspapers, and magazines are perhaps the        while authoring a paper and commuting on the train;
most valuable content that a professional has and          finding a particular tile model that was used during a
these are available digitally now. RSS feeds from pro-     past home renovation by retrieving the contractor’s
fessional organizations will improve this situation.       specifications and invoice; recalling a distant colleague
This not only implies that the scanning process will be    by looking at all correspondence about “storage”;
eliminated; there is also the opportunity for metadata     replaying a stored phone message for a name or possi-

                                                                  COMMUNICATIONS OF THE ACM January 2006/Vol. 49, No. 1   93
                                                                                         Web page visits, meetings, and so
                                                                                         forth, coupled with the fact that
                                                                                         we have powerful ways to search
                                                                                         for content, one might conclude
a
                                                                                         that no organization is needed. In
                                                                                         effect, everything can be in one,
                                                                                         large folder and items are
                                                                                         retrieved by their content. This is
                                                                                         the exact opposite of how the
                                                                                         project started five years ago—
                                                                                         over 30,000 items were named
                                                                                         and placed in approximately
b                                                                                        1,500 file folders, and retrieval
                                                                                         was principally by name. Both
                                                                                         views are valid—such organiza-
                                                                                         tional principles are the domain
                                                                                         of classifications and ontologies
                                                                                         including the Semantic Web.
                                                                                         However, with large quantities of
                                                                                         information, users are not just
                                                                                         unwilling to do this, but are in
c                                                                                        fact unable to do it. Special skills
                                                                                         are required to construct useful
                                                                                         classifications. The first impulse
    Figure 3a. SenseCam light intensity and vibration versus time.   we and others have felt is to just wish away the use-
    Figure 3b. SenseCam photos taken based on triggering sensors.
    Figure 3c. BodyMedia calories burned per minute using BodyBugg
                                                                     fulness of metadata and hierarchies. But full-text
    armband sensors.                                                 search is not enough; in our experience, many items
                                                                     require some other attributes to be found. Further-
    bly sharing such a message; using a caller name to               more, hierarchical organizational schemes have been
    identify a particular call time to retrieve a Web page           developed with good reason: flat tagging systems
    being viewed at that time.                                       have difficulty coping with scale. Hierarchy allows
                                                                     for broadening and narrowing one’s scope in a mean-




         W
                              hile recall is critical, the col-      ingful way. To avoid having to become professional
                              lection is so large that the           curators constructing our own personal classifica-
                              user cannot remember                   tions, we have become interested in classification
                              much of the contents, and              sharing. We are experimenting with hierarchical clas-
                              will never search for                  sifications that will be developed by others to be
                              them—in effect never “use”             downloaded by the user, and which contain extra
    them. Thus, a killer app is the screen saver. Ours               information such as synonyms and descriptions to
    shows both photos and short video clips (selected                ease their use. One such classification we have devel-
    from longer video files). The MyLifeBits screensaver             oped is document type, which contains several hun-
    allows us to enjoy pictures and videos much more                 dred unique entries such as article, bill, will, business
    while pleasantly refreshing our memories; videos were            card, report card, greeting card, and birth certificate.
    almost never watched prior to using the screensaver.             Document type can be broken into a few different
    Furthermore, the screensaver has been a great place to           dimensions such as size, form, content, and supplier
    encourage comments and ratings. In the context of a              to enhance retrieval.
    family room, commenting on media has become a                        But even with convenient classifications and labels
    fun activity. The children join in, wondering: what              ready to apply, we are still asking the user to become
    will come up next? Who can say something interest-               a filing clerk—manually annotating every document,
    ing about it? Furthermore, we observe that the screen-           email message, photo, or conversation. We have
    saver in the family room regularly elicits comments in           worked on improving the tools, and to a degree they
    the form of ordinary conversation; by capturing these            work, but to provide higher coverage of the collection
    comments their number and value increase.                        more must be done automatically. The first, easy step
       With the vast flow of content including email,                is to stop throwing out any potentially useful meta-

    94      January 2006/Vol. 49, No. 1 COMMUNICATIONS OF THE ACM
data. Time is probably the most important attribute         CONCLUSION
in our database, yet some photo-editing programs            The first 50 years of computing were dominated by
erase the value for the date the image was taken. Just      numbers and text. Most of the items in personal
having time and location would be a stride forward.         computers were correspondence including email,
Even capture itself must be more automatic on this          spreadsheets, papers, and presentations. The next era
scale so the user isn’t forced to interrupt their normal    in computing is one in which PCs go beyond type-
life in order to become their own biographer.               writers, calculators, and communication devices to
                                                            capture, store, organize, and present a personal life-




  O
                      ne factor that discourages the use    time archive that expands to include multimedia
                      of new organizational techniques      (images, video, sound) and then goes even further. It
                      is the dependence of email clients,   is fundamentally a transaction processing system
                      legacy file systems, and other        that records virtually everything in a person’s life at
                      applications on their own inde-       meaningful resolution—a user’s interaction with
                      pendent hierarchical structures.      others, as well as logging location, calories, heart
We agree with Boardman [2] that folder structures           rate, temperature, steps taken, Web pages, mouse
should be integrated—in our case, also integrated with      clicks, and heart beats.
our more flexible collection structure. Reporting tools        No matter how many tools we add to this project,
with appropriate visualization are very useful applica-     there always seems to be an inexhaustible backlog of
tions. A simple query-based tool can be remarkably          new capabilities to add, and new questions to answer.
insightful and useful from “how I spend my time” to         We have, however, created a very useful database-
“count and space used” by different items. Reports can      oriented platform that can facilitate the exploration of
track what is being worked on or being thought about,       these applications. MyLifeBits will serve as a platform
for example by plotting the word “budget” or “nomi-         for research as we continue to study the many issues
nating committee” against time. Figure 2c shows the         related to personal lifetime storage. It has established
mouse and keyboard activities on a hourly and daily         a new benchmark for what we believe future personal
basis for each active screen. In this fashion the amount    computers must be. c
of work on a document, spreadsheet, Web page, or
other activities can be logged.                             References
   Programs that can assist in the creation or auto-        1. Bell, G. A personal digital store. Commun. ACM 44, 1 (Jan. 2001),
                                                               86–91.
matically create trip diaries and stories will consider-    2. Boardman, R. Workspaces that work: Towards unified personal infor-
ably increase use, especially for future viewers who           mation management. In Proceedings of HCI2002, People and Computers
                                                               XVI—Memorable Yet Invisible. Volume 2, 216–7, London, 2002.
have no idea of the content. For example, a fishing         3. Bush, V. As we may think. The Atlantic Monthly 176, 1 (July 1945),
trip diary with a timeline, animated maps, and anno-           101–108.
tations is substantially more valuable to us and our        4. Cheng, W., Golubchik, L. and Kay, D. Total recall: Are privacy changes
                                                               inevitable? In Proceedings of The First ACM Workshop on Continuous
progeny than a collection of unlabeled photos in a             Archival and Retrieval of Personal Experiences (CARPE ’04) (Oct. 15,
labeled folder.                                                2004, New York), 86–92.
                                                            5. Gemmell, J., Williams, L., Wood, K., Bell, G., and Lueder, R. Passive
   New capture devices vastly broaden the nature of            capture and ensuing issues for a personal lifetime store. In Proceedings of
personal recording. Passive picture taking using the           The First ACM Workshop on Continuous Archival and Retrieval of Per-
sensor-enhanced (see Figure 3a) SenseCam is also very          sonal Experiences (CARPE ‘04), (Oct. 15, 2004, New York), 48–55.
promising [5] whereby a camera captures several
thousand photos a day (see Figure 3b) complete with
voice comments, conversations, and location. Figure         Jim Gemmell (jgemmell@microsoft.com) is a researcher with
                                                            Microsoft Research in Redmond, WA.
3c provides still another glimpse of this future as a       Gordon Bell (gbell@microsoft.com) is a senior researcher with
BodyMedia on-body armband logs every step taken,            Microsoft Research in San Francisco, CA.
heart rate, and caloric output.                             Roger Lueder (rlueder@microsoft.com) is a software development
   While we can foresee a time when everything can          engineer with Microsoft in Redmond, WA.
be captured, easily found, and utilized, it is not clear
                                                            Permission to make digital or hard copies of all or part of this work for personal or class-
whether this capability will always be desired and in       room use is granted without fee provided that copies are not made or distributed for
some cases allowed. For example, lifetime capture [4]       profit or commercial advantage and that copies bear this notice and the full citation on
                                                            the first page. To copy otherwise, to republish, to post on servers or to redistribute to
raises many questions that lie beyond the scope of our      lists, requires prior specific permission and/or a fee.
research, touching on legal and societal issues (see the
article “Digital Memories in an Era of Ubiquitous
Computing and Abundant Storage” in this issue for
more on this topic).                                        © 2006 ACM 0001-0782/06/0100 $5.00



                                                                       COMMUNICATIONS OF THE ACM January 2006/Vol. 49, No. 1                      95
