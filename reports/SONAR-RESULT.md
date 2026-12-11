# Actual SonarQube result

Verified December 5, 2026 using local SonarQube Community Build 26.11.0.134175 and official SonarScanner for NPM 5.0.2. Project: shine-notes. Profiles: Sonar way core for JavaScript and CSS. Sources: client/src and server/src; tests: client/test and server/test. Both LCOV reports imported.

- Server processing succeeded for task 765c71f3-8031-4e14-9799-5b5643e19a60.
- Quality gate: OK. New-code coverage: 81.8% (threshold 80%). Overall coverage: 81.5%.
- New violations: 0; open findings: 0. The JSON retains five CLOSED historical findings, not five unresolved issues.
- Duplication: 0.0%. Bugs, vulnerabilities, code smells and security hotspots: 0 in the configured analysis.
- Initial December 5 scan failed coverage (78.6%) and flagged a focus comparison. Added failure-path SQL tests and simplified keyboard focus-boundary handling using native :focus matching. Re-ran tests and analysis without reducing the gate or excluding source from coverage.

The scanner recorded base Git revision 07b519e77f45932097d4e603ed92052053898a43 while analyzing the uncommitted local working files. Missing blame warnings reflect uncommitted edits. This result must not be described as a scan of the earlier merged PR.

Evidence: sonar-gate.json, sonar-issues.json and sonar-measures.json. Dependency audit is separate (reports/dependency-audit.json, zero advisories at verification time). No credential is included in these reports.

This is limited static analysis, not a guarantee of zero defects or comprehensive security. Community Build does not cover all critical injection vulnerabilities. Separate owner-isolation, SQL parameter binding and HTML sanitization checks passed. Local dashboard: http://127.0.0.1:9000/dashboard?id=shine-notes while the server runs.
