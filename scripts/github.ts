import fs from "node:fs";
import path from "node:path";

export interface ContribDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ContribData {
  source: "github" | "sample";
  totalContributions: number;
  weeks: ContribDay[][];
}

const LEVEL_MAP: Record<string, 0 | 1 | 2 | 3 | 4> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

const ROOT = process.cwd();
const SAMPLE_PATH = path.join(ROOT, "src", "content", "contrib.sample.json");
const OUT_PATH = path.join(ROOT, "public", "contrib.json");

function buildDeterministicSample(): ContribData {
  if (fs.existsSync(SAMPLE_PATH)) {
    const raw = JSON.parse(fs.readFileSync(SAMPLE_PATH, "utf8")) as ContribData;
    return {
      source: "sample",
      totalContributions: 0,
      weeks: raw.weeks.slice(-52),
    };
  }
  const weeks: ContribDay[][] = [];
  const end = new Date("2026-12-05T00:00:00Z");
  const start = new Date(end.getTime() - (52 * 7 - 1) * 86_400_000);
  for (let w = 0; w < 52; w++) {
    const days: ContribDay[] = [];
    for (let d = 0; d < 7; d++) {
      const dt = new Date(start.getTime() + (w * 7 + d) * 86_400_000);
      const wave = Math.sin(w * 0.35 + d * 0.9) + Math.cos(w * 0.17 - d * 0.5);
      const level = (
        wave > 1.25 ? 4 : wave > 0.65 ? 3 : wave > 0.05 ? 2 : wave > -0.45 ? 1 : 0
      ) as 0 | 1 | 2 | 3 | 4;
      days.push({
        date: dt.toISOString().slice(0, 10),
        count: 0,
        level,
      });
    }
    weeks.push(days);
  }
  return { source: "sample", totalContributions: 0, weeks };
}

async function fetchFromGitHub(
  token: string,
  username?: string
): Promise<ContribData | null> {
  const query = username
    ? `query($login: String!) {
        user(login: $login) {
          contributionsCollection {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  date
                  contributionCount
                  contributionLevel
                }
              }
            }
          }
        }
      }`
    : `query {
        viewer {
          contributionsCollection {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  date
                  contributionCount
                  contributionLevel
                }
              }
            }
          }
        }
      }`;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "portfolio-contrib-build",
    },
    body: JSON.stringify(
      username ? { query, variables: { login: username } } : { query }
    ),
  });

  if (!res.ok) return null;
  const json = (await res.json()) as {
    data?: {
      viewer?: { contributionsCollection?: { contributionCalendar?: unknown } };
      user?: { contributionsCollection?: { contributionCalendar?: unknown } };
    };
  };

  const cal = (
    username
      ? json.data?.user?.contributionsCollection?.contributionCalendar
      : json.data?.viewer?.contributionsCollection?.contributionCalendar
  ) as
    | {
        totalContributions: number;
        weeks: {
          contributionDays: {
            date: string;
            contributionCount: number;
            contributionLevel: string;
          }[];
        }[];
      }
    | undefined;

  if (!cal?.weeks?.length) return null;

  const weeks: ContribDay[][] = cal.weeks.slice(-52).map((w) =>
    w.contributionDays.slice(0, 7).map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level: LEVEL_MAP[d.contributionLevel] ?? 0,
    }))
  );

  while (weeks.length < 52 && weeks[0]) {
    weeks.unshift(
      Array.from({ length: 7 }, () => ({
        date: weeks[0][0].date,
        count: 0,
        level: 0 as const,
      }))
    );
  }

  return {
    source: "github",
    totalContributions: cal.totalContributions,
    weeks,
  };
}

async function main() {
  const token = process.env.GITHUB_TOKEN?.trim();
  const username = process.env.GITHUB_USERNAME?.trim();

  let data: ContribData | null = null;
  if (token) {
    try {
      data = await fetchFromGitHub(token, username);
    } catch {
      data = null;
    }
  }

  if (!data) {
    data = buildDeterministicSample();
  }

  if (!fs.existsSync(SAMPLE_PATH)) {
    fs.writeFileSync(
      SAMPLE_PATH,
      JSON.stringify(
        {
          source: "sample",
          totalContributions: 0,
          weeks: data.weeks.map((w) =>
            w.map((d) => ({ date: d.date, count: 0, level: d.level }))
          ),
        },
        null,
        2
      )
    );
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify(data));
  console.log(
    `[github] wrote ${OUT_PATH} (source=${data.source}, weeks=${data.weeks.length})`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

