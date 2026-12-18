/**
 * Lighthouse CI budget for the built site.
 *
 * Failures are split by what the repo controls:
 *   - accessibility, SEO and best practices are hard failures;
 *   - performance is a warning, because the audit server does not compress and
 *     a shared CI runner is noisy;
 *   - the script weight budget is a hard number we do control.
 */
module.exports = {
  ci: {
    collect: {
      startServerCommand: "python3 -u -m http.server 4173 --directory dist",
      startServerReadyPattern: "Serving HTTP",
      url: ["http://localhost:4173/"],
      numberOfRuns: 1,
      settings: {
        chromeFlags: "--no-sandbox",
      },
    },
    assert: {
      assertions: {
        "categories:accessibility": ["error", { minScore: 1 }],
        "categories:seo": ["error", { minScore: 1 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.05 }],
        // The audit server does not compress, so this is a floor rather than
        // the production score.
        "categories:performance": ["warn", { minScore: 0.9 }],
        // Current build transfers ~290 kB of script with the audit server
        // uncompressed; the budget leaves ~10% headroom before failing.
        "resource-summary:script:size": ["error", { maxNumericValue: 320000 }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: ".lighthouse/reports",
    },
  },
};
