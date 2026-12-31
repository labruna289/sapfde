# bw-datasphere-reconciliation

Classification rules from the sapfde guide [Can we switch off the BW report?](https://sapfde.com/guides/bw-datasphere-reconciliation-agent/). All data is synthetic. Nothing here connects to an SAP system.

- `classify.mjs`: returns one status for a figure read from SAP BW and SAP Datasphere.
- `test/classify.test.mjs`: the test cases from the guide, plus missing data and unapproved changes.

Run with `npm test` (Node 22 or later, no dependencies).
