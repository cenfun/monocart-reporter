# Report overview

Open the [live report](https://cenfun.github.io/monocart-reporter/report/) or [generate your own](./get-started.md). The examples below follow one failed test from the results grid to its assertion error, then show how to compare worker activity across the run.

## Filter by outcome {#filter}

Select **Failed** above the grid to focus on failures. Select **Flaky** to investigate tests that passed on retry. Select **Tests** to return to all outcomes.

In this run, 13 of 80 tests failed. The row for **Example Case 2 Data Driven Test** shows an error and a paperclip. Open the case to see the assertion and its attachments.

![Results grid with outcome filters, test hierarchy and a failed data-driven test](/report-grid.webp)

## Group and search {#search}

- Expand the arrows beside a project, file or suite to see its tests. Use the gear next to Search to change **Grouping Options**. Set [groupOptions](./options.md#groupoptions) to choose the initial levels.
- Enter part of a test title in **Search**. To look up an owner or Jira key, make the [custom column searchable](./custom-fields.md#searchable-fields) and select it under **Searchable Fields** in the search dropdown.
- To search [step subtitles](./metadata.md#step-metadata) in the grid, enable **Step** in **Grouping Options**, then select **Subtitle** under **Searchable Fields**.

## Inspect a failure {#failure}

Click a test title to open its details. Enable **Only Failed** to narrow the step list, then expand the first failing step. In this example, `toBe` expected the string `"wrong-index"` but received the number `1`.

![Case details showing the failed assertion, error context and a trace from Retry #1](/report-failure.webp)

Check the attempt label before opening an attachment. Here, **View trace** belongs to **Retry #1**, not the initial failure. Compare the two error contexts before assuming both attempts failed for the same reason. If a trace won't open, see [Trace viewer](./trace.md). If a file is missing, check [attachment paths](./options.md#attachments).

To add notes or diagrams to a test, see [Markdown attachments](./custom-fields.md#markdown-attachments).

## Compare workers and runs {#timeline}

Open the summary using the list icon at the top right. **Trends** compares runs when [history is configured](./trend.md). **Timeline** shows the workers in the current run.

![Historical test outcomes above four worker timelines and CPU and memory charts](/report-timeline.webp)

Look for long intervals where only one worker is busy. Compare CPU and memory activity over the same interval before changing concurrency. Parallel work overlaps, so adding worker durations does not give elapsed time.
