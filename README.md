# Library Angel for Mac and Windows

Photograph a shelf to explore a child’s books as a hexagon map. The other tab, **Slop Meter**, offers a private, optional review.

On the opening screen, **Explore a sample map** lets you browse Robin’s 14 books without connecting an account. The sample includes jacket thumbnails for the books and recommendations. They load with the app, even offline in the local version. Choose **Library Angel home** from the shelf menu to return to that screen.

## Run on a laptop

1. Install [Node.js](https://nodejs.org/) with npm. Use Node 24 LTS or a current version at least 22.13.
2. Unzip the folder. On a Mac open **Start.command**. On Windows open **Start.cmd**. The first launch installs dependencies from npm. Keep the terminal open while using the app. If your system prevents opening a script, use the commands below from the folder.
3. Open **[127.0.0.1:4321](http://127.0.0.1:4321/)** if the browser doesn't open. Choose **Map my bookshelf**, enter a nickname and age, then select **Continue**.
4. Choose one or more shelf views or covers. Tap an image to inspect it. The corner controls crop or remove it. Choose **Connect OpenAI** and enter your own [OpenAI API key](https://platform.openai.com/api-keys). Scan once for the batch.
5. Press Control+C in the terminal to stop. Reopening the app takes you to your saved map. Each laptop installation has one shelf and needs no app login.

```sh
npm ci
npm start
```

Scans, topic generation and optional reviews use your API balance. The local app has no submission quota. Your project needs access to GPT-6.1 Terra. There is no model fallback. The app keeps the key in server memory until you disconnect or stop. For unattended use you can put OPENAI_API_KEY in a private .env.local beside local.mjs or supply it through the process environment. A saved key is loaded again on restart. Never put keys in public/ or commit them.

Wait for photo uploads to finish and tap **Scan**. Once you see progress you can close the browser tab. Leave the server running on your computer and reopen [Library Angel](http://127.0.0.1:4321/) to see your results.

## Update an existing installation

Stop the previous server with Control+C. Unzip the new version in a fresh folder, then launch it using the same computer account. Your existing books, map and saved photos stay in `~/.shelf-map`. If you set `SHELF_DIR`, keep using that same folder. The map automatically applies updated concept rules to saved books when you open it.

## Explore

Tap the winged heart, **Library Angel** or your child’s name at the top left to open **Your shelf**. The **Map** tab takes you back to the full map.

The center opens the books for the current concept, or the whole shelf at home. Each outer hexagon leads one level deeper. For example, choose **Animals → Birds → Owls**. When a topic has no smaller branches, its books and **Read next** stay in view. A book can appear in several branches.

Library Angel groups crowded branches as the shelf grows. For example, **Daily life → Activities → Hand motions → Clapping** can appear when several books feature hand motions. Small branches stay short. Existing shelves regroup when you open them, without another scan or an API call for sorting. For new books the app asks for a few distinctive, well-supported topics and reuses category names across the shelf.

If more than six choices remain, use **More families** at home or **More concepts** inside a branch to see the next six. **Previous** takes you back a page. With more than twelve choices, **All** opens the full list for that branch. Back restores the page you left. Tap a name in the path to return to that level. Search finds titles, creators and concepts.

Open **Your books** to see full public covers, titles and authors. In **Needs a look**, confirm a possible match, choose an alternative, edit the details or skip it. Keep scrolling and tap **Add to shelf** for each book. Each choice saves separately. A checkmark confirms the save, and the map updates in the background. Close the list when you’re done. Saved books without a public cover use a placeholder. A public cover may be from another edition.

For an unidentified book, tap **View shelf photo** to see a private close-up, then **Full photo** to see where the book was on the shelf. If no position was saved, you’ll see the full photo. Open **Your shelf → Skipped books** to revisit skipped matches. Tap **Identify book** to enter the title and author. Deleting the original photo also removes its preview.

Open a book to **Edit title or author**, **Refresh cover**, or **Remove from shelf**. Editing keeps the current cover unless you check the refresh box. If no new cover matches, the old one stays.

New scans check saved public book records before searching Open Library by title, author or ISBN. The local app stores those records and cover images in its SQLite database. The cache contains no shelf photos, profiles or family corrections.

Library Angel checks each book for usable concepts after a scan, a confirmed match or a title or author change. If the first pass leaves a gap, it searches public descriptions for that book, with at most two text searches. Select a topic and tap the book to see the evidence. A title-only subject is marked separately when the work is ambiguous. Save a more complete title or author to look again. Cover refresh remains optional. This research is separate from the Slop Meter.

Connecting a key locally also fills gaps in older maps. Public lookups use the same OpenAI balance as scans. They do not use another photo upload.

Named characters appear under **Characters**. Select one to see the books in which that character appears. An animal topic can bring together different characters of the same kind. To check a connection, select the topic, then tap a book under **Your books**. Where a supporting public record is available, tap **Concept source**.

A clear book can be saved without enough evidence for a topic. Later batches open **What’s new**. Select a change or choose **Skip** for the full map. A repeated sighting adds no ownership or preference weight.

Open a suggestion in **Read next** and tap **I already have this book** to add it to **Your books** and see its concepts. The book drops out of recommendations. This uses no photo uploads and leaves your preferences alone. You can edit or remove it like any other book.

**More like this** and **Not for us** take priority. Repeated writing or illustration features can influence suggestions. The app does not ask which books were gifts or infer a purchase from ownership. Recommendations come from a bounded catalog of 82 real books. The map can include books and subjects outside it. Suggestions stop when no supported match remains.

Tap **Slop Meter** and choose **Get my card**. The percentage counts slop books among the books checked. Close calls stay in the total. The card shows your shelf persona. Turn on **Show book covers** to include up to five worst offenders. Under **Slop books**, open a title for its review source when available and **Try this instead**. A familiar premise or a short description is never enough to call a book slop.

Use **Add shelf photo** to choose one of your saved shelf photos. Without a photo, the score appears on a solid color from the map. A selected photo fills the top of the card behind the score. Open **Adjust photo** to zoom, drag or center the crop. **Remove photo** returns to the plain card and keeps the original on your shelf. **Save image** exports the 1080 × 1350 PNG. **Share** opens the device share sheet or offers a copy or download where native sharing is unavailable.

The meter gives books the benefit of the doubt. A familiar rhythm, a face a baby can recognize or one small detail to discover can be enough. An automatic flag needs a clear, substantial problem in the writing or evidence that a sales hook has replaced the book. Ordinary books pass. A reservation or an estimate alone cannot count against a shelf. Prizes, popularity, subject and series membership never decide a verdict. Each slop book comes with a suggested alternative. This is a playful opinion, with no target flag rate.

The review uses only text. It reuses map notes and matching observations and can make at most one web search in one model request per book. It never sends a shelf photo, a cover or interior pages for scoring. The app can rescore saved judgments from the previous meter without a new search. The local app uses the same scoring rules as the demo. The demo’s private table of individual editorial decisions stays on the server. After an interruption, choose **Retry**, **Skip this book** or **Keep results**. A shelf photo appears on the share card only if you select one. Inspect the preview before sharing. The map and child’s profile stay off the card.

## Privacy and recovery

- The local server listens on 127.0.0.1. Use it on your own computer. The local account has no login barrier for other people using that computer.
- Selected photos are prepared in the browser and placed in your private draft. The server strips metadata and stores JPEG copies. The longest side is capped at 6,000 pixels, with at most 16 megapixels and 4.1 MB per prepared image. Large images can lose spine detail. Add a closer view if needed. Scanning uses the full prepared photo unless you crop it yourself.
- Scanning sends selected photos to OpenAI. Identified titles and credits may go to OpenAI and Open Library. Concept lookups and reviews use OpenAI web search for public sources. The app omits profile fields from model requests. Avoid including people or sensitive material in photos. AI can misread a book, infer an incorrect detail or misjudge a source.
- **Your shelf → Your photos** deletes saved photos individually while retaining the book records. **Delete this shelf** removes the collection. Remove unwanted queued photos in the uploader.
- **Your shelf → Save private backup** creates a signed file containing the committed collection and photos. Treat it as sensitive. It is not encrypted. **Restore a backup** is available on an empty installation or account. It checks the original installation or account signature. Back up before erasing anything.
- The local folder is `~/.shelf-map` by default. It holds shelf.sqlite and backup.key. To move computers, stop the app and transfer that whole private folder securely. Losing backup.key prevents restoring a signed export. SHELF_DIR changes the data directory and PORT changes the port.
- Completed work is saved as it goes. If a request is interrupted with unknown cost, the app waits for a deliberate retry. A retry can cost more. Keep results to save supported work.

## Tests

Run `npm ci` and `npm test` for the offline suite. It uses controlled responses and temporary storage. Run `npm run build` to refresh browser dependencies. To deliberately spend API credits on an authorized photo test, create the private key file described above and use this separate command. Use a new directory outside the checkout. Results contain private readings and usage. Identical requests reuse the saved results there.

```sh
node --env-file=.env.local scripts/benchmark.mjs ../private-results /path/to/authorized-shelf.jpg
```

See [asset and catalog notes](ATTRIBUTION.md) and [license](LICENSE).
