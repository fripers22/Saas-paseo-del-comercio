import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const OUT_ROOT = path.join(process.cwd(), "artifacts", "responsive-matrix");

const VIEWPORTS = [
  { name: "w320-h568", width: 320, height: 568 },
  { name: "w360-h640", width: 360, height: 640 },
  { name: "w360-h740", width: 360, height: 740 },
  { name: "w360-h780", width: 360, height: 780 },
  { name: "w375-h667", width: 375, height: 667 },
  { name: "w375-h812", width: 375, height: 812 },
  { name: "w390-h844", width: 390, height: 844 },
  { name: "w393-h852", width: 393, height: 852 },
  { name: "w400-h800", width: 400, height: 800 },
  { name: "w412-h915", width: 412, height: 915 },
  { name: "w414-h736", width: 414, height: 736 },
  { name: "w414-h896", width: 414, height: 896 },
  { name: "w428-h926", width: 428, height: 926 },
  { name: "w430-h932", width: 430, height: 932 },
  { name: "w432-h984", width: 432, height: 984 },
  { name: "w480-h800", width: 480, height: 800 },
  { name: "w600-h1024", width: 600, height: 1024 },
  { name: "w768-h1024", width: 768, height: 1024 },
];

const ROUTES = [
  { name: "home", path: "/", checkCarousel: true },
  { name: "plazoleta-juguetes", path: "/plazoleta/juguetes", checkCarousel: false },
];

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function getRunDir() {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const runDir = path.join(OUT_ROOT, stamp);
  ensureDir(runDir);
  return runDir;
}

async function evaluateLayout(page) {
  return page.evaluate(() => {
    const docEl = document.documentElement;
    const body = document.body;

    const viewportWidth = window.innerWidth;
    const scrollWidth = Math.max(docEl.scrollWidth, body?.scrollWidth || 0);
    const overflowX = scrollWidth - viewportWidth;

    const carousel = document.querySelector(".plaza-carousel");
    const cards = Array.from(document.querySelectorAll(".plaza-carousel-item"));

    let clippedLeft = 0;
    let clippedRight = 0;
    let visibleCards = 0;

    if (carousel) {
      const c = carousel.getBoundingClientRect();
      cards.forEach((el) => {
        const r = el.getBoundingClientRect();
        const intersects = r.bottom > c.top && r.top < c.bottom;
        if (!intersects) return;

        visibleCards += 1;

        if (r.left < c.left - 6 && r.right > c.left + 6) clippedLeft += 1;
        if (r.right > c.right + 6 && r.left < c.right - 6) clippedRight += 1;
      });
    }

    return {
      viewportWidth,
      scrollWidth,
      overflowX,
      hasCarousel: Boolean(carousel),
      visibleCards,
      clippedLeft,
      clippedRight,
    };
  });
}

async function measurePhase(page, screenshotPath) {
  const metrics = await evaluateLayout(page);
  await page.screenshot({ path: screenshotPath, fullPage: true });
  return metrics;
}

async function run() {
  const runDir = getRunDir();
  const report = {
    baseUrl: BASE_URL,
    createdAt: new Date().toISOString(),
    summary: {
      totalChecks: 0,
      failedChecks: 0,
    },
    results: [],
  };

  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
  });

  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        isMobile: true,
        hasTouch: true,
      });

      await context.addInitScript(() => {
        try {
          sessionStorage.setItem("intro_completed", "true");
        } catch {
          // ignore
        }
      });

      const page = await context.newPage();
      page.setDefaultTimeout(30000);

      for (const route of ROUTES) {
        const targetDir = path.join(runDir, vp.name, route.name);
        ensureDir(targetDir);

        const url = `${BASE_URL}${route.path}`;
        await page.goto(url, { waitUntil: "networkidle" });
        await page.waitForTimeout(700);

        const entry = {
          viewport: vp,
          route: route.path,
          checks: {},
          failures: [],
        };

        entry.checks.initial = await measurePhase(
          page,
          path.join(targetDir, "initial.png"),
        );

        if (route.checkCarousel) {
          await page.keyboard.press("ArrowLeft");
          await page.waitForTimeout(280);
          entry.checks.afterArrowLeft = await measurePhase(
            page,
            path.join(targetDir, "after-arrow-left.png"),
          );

          await page.keyboard.press("ArrowRight");
          await page.waitForTimeout(280);
          entry.checks.afterArrowRight = await measurePhase(
            page,
            path.join(targetDir, "after-arrow-right.png"),
          );
        }

        const initial = entry.checks.initial;

        for (const [phase, m] of Object.entries(entry.checks)) {
          report.summary.totalChecks += 1;

          if (m.overflowX > 2) {
            entry.failures.push(`${phase}: overflowX=${m.overflowX}`);
          }

          if (route.checkCarousel && m.hasCarousel) {
            const asymmetry = Math.abs(m.clippedLeft - m.clippedRight);
            if (asymmetry > 0) {
              entry.failures.push(
                `${phase}: asymmetric clipping left=${m.clippedLeft}, right=${m.clippedRight}`,
              );
            }

            if (phase !== "initial") {
              const leftDelta = m.clippedLeft - initial.clippedLeft;
              const rightDelta = m.clippedRight - initial.clippedRight;
              const deltaAsymmetry = Math.abs(leftDelta - rightDelta);
              if (deltaAsymmetry > 0) {
                entry.failures.push(
                  `${phase}: clipping delta asymmetry leftDelta=${leftDelta}, rightDelta=${rightDelta}`,
                );
              }
            }
          }
        }

        if (entry.failures.length > 0) {
          report.summary.failedChecks += 1;
        }

        report.results.push(entry);
      }

      await context.close();
    }
  } finally {
    await browser.close();
  }

  const reportPath = path.join(runDir, "report.json");
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf8");

  const lines = [];
  lines.push(`Responsive matrix completed.`);
  lines.push(`Base URL: ${BASE_URL}`);
  lines.push(`Output: ${runDir}`);
  lines.push(`Total checks: ${report.summary.totalChecks}`);
  lines.push(`Checks with failures: ${report.summary.failedChecks}`);

  if (report.summary.failedChecks > 0) {
    lines.push("Failed entries:");
    for (const item of report.results) {
      if (item.failures.length === 0) continue;
      lines.push(`- ${item.viewport.name} ${item.route}`);
      for (const f of item.failures) {
        lines.push(`  * ${f}`);
      }
    }
  }

  console.log(lines.join("\n"));

  process.exit(report.summary.failedChecks > 0 ? 1 : 0);
}

run().catch((error) => {
  console.error("responsive-matrix failed:", error);
  process.exit(1);
});
