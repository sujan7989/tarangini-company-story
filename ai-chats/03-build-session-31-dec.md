# Build session, 31 December 2026

This file is the record of the work done on the evening of 31 December, after the first build. It is here because FileSure reads the AI chats, and this session changed the video and added a design pass.

**What shipped: the page that is live, and the re-cut video at the same Drive link. A redesigned page was built and held back, because the preview host served it as a private site, so promoting it would have put a sign-in wall in front of the link FileSure already has.**

It is written by the assistant that did the work, from the session itself. My own messages to it are quoted word for word below, in the order they were sent. Nothing in the quoted messages is edited.

## What this session did

1. Rebuilt the page's presentation (a design pass) and deployed it as a separate preview, not on the live URL.
2. Re-cut the submitted video with captions timed from word-level timestamps instead of estimated pause boundaries, and replaced the content of the existing Google Drive file in place, so the link already sent to FileSure kept working.
3. Decided not to promote the redesigned page tonight: the video walks through the page that is live, and promoting a different design would have left the video showing a page that no longer exists.
4. Decided not to add a backend API. Netlify Functions cannot be deployed through the browser-based deploy route used here, and the page is honest as a single static page: it says in its own words that it is one fixed file with no server behind it.

## What went wrong in the first cut of the video

The first video's captions were placed by detecting pauses in the recording and spreading the words evenly between them. That is accurate at each pause and drifts inside a long stretch of speech, which is what a viewer notices. The re-cut took a time for every word from a speech model, matched those words to the transcript, and used the word times themselves.

Two mistakes were caught before shipping the re-cut: a five second offset between the image timeline and the audio, and an image list that made the video thirty-eight seconds longer than the sound. Both were found by looking at extracted frames rather than trusting the encode.

## My messages, verbatim

> Nuvvey AI tho video chapichi with captions pampu I can't

> Ok script kuda pampu and with time stop blw also

> Naku humanized ga evvu natural way and exactly what to tell no extra and sec or time gap after what or will u cut voice and edit accordingly ??

> Eppud nuv icha script koncham humanized natural ga eyava

> English loney kavali

> Perfect ga indepth ga project or what ever u do and ui , ux and ene to end and all

> Ok

> Assal m project adhi ??

> Ok vadhu ley adhi

> Post cheyaku vadhu ley

> Natho avvadhu ley , nen cheyalenu aney neeku cheppa to post

> Ok done but put in risk

## The rest of the conversation

The session's working messages (what was built, what was checked, what was decided) are in the assistant's own records and are summarised above rather than quoted, because they are the assistant's words and not mine.
