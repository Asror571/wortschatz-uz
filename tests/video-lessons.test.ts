import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HOEREN_TRACKS } from "@/lib/hoeren/tracks";
import {
  computeVideoLibraryStats,
  isVideoLessonCompleted,
  loadVideoProgress,
  markVideoWatched,
  recordVideoLinePracticed,
  recordVideoQuizResult,
} from "@/lib/hoeren/video-progress";

function installMockWindowStorage() {
  const store = new Map<string, string>();
  const events: string[] = [];
  const originalWindow = globalThis.window;

  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
      dispatchEvent: (ev: Event) => {
        events.push(ev.type);
        return true;
      },
    },
  });

  return {
    events,
    restore: () => {
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: originalWindow,
      });
    },
  };
}

describe("Video darslar (/video & /video/[id])", () => {
  it("persists watched, practiced lines, and quiz scores accurately", () => {
    const mock = installMockWindowStorage();
    try {
      expect(loadVideoProgress()).toEqual({});

      markVideoWatched("hoeren-a1-vorstellung");
      let progress = loadVideoProgress();
      expect(progress["hoeren-a1-vorstellung"]?.watched).toBe(true);
      expect(isVideoLessonCompleted(progress["hoeren-a1-vorstellung"], 5)).toBe(
        false,
      );

      recordVideoLinePracticed("hoeren-a1-vorstellung", 0, 5);
      recordVideoLinePracticed("hoeren-a1-vorstellung", 0, 5);
      recordVideoLinePracticed("hoeren-a1-vorstellung", 2, 5);
      progress = loadVideoProgress();
      expect(progress["hoeren-a1-vorstellung"]?.practicedLines).toEqual([0, 2]);
      expect(isVideoLessonCompleted(progress["hoeren-a1-vorstellung"], 5)).toBe(
        false,
      );

      recordVideoQuizResult("hoeren-a1-vorstellung", 33);
      progress = loadVideoProgress();
      expect(progress["hoeren-a1-vorstellung"]?.quizBestPct).toBe(33);
      expect(isVideoLessonCompleted(progress["hoeren-a1-vorstellung"], 5)).toBe(
        false,
      );

      recordVideoQuizResult("hoeren-a1-vorstellung", 100);
      progress = loadVideoProgress();
      expect(progress["hoeren-a1-vorstellung"]?.quizBestPct).toBe(100);
      expect(progress["hoeren-a1-vorstellung"]?.quizAttempts).toBe(2);
      expect(isVideoLessonCompleted(progress["hoeren-a1-vorstellung"], 5)).toBe(
        true,
      );

      const stats = computeVideoLibraryStats(
        [
          {
            id: "hoeren-a1-vorstellung",
            lines: new Array(5).fill({ de: "x", uz: "y" }),
          },
          {
            id: "hoeren-a2-arzt",
            lines: new Array(6).fill({ de: "x", uz: "y" }),
          },
        ],
        progress,
      );
      expect(stats.completedCount).toBe(1);
      expect(stats.totalCount).toBe(2);
      expect(stats.completionPct).toBe(50);
      expect(stats.practicedLinesTotal).toBe(2);
      expect(stats.watchedCount).toBe(1);
    } finally {
      mock.restore();
    }
  });

  it("ensures every video lesson has valid lines, vocab, grammar notes, questions, and safe YouTube embeds", () => {
    const videoTracks = HOEREN_TRACKS.filter(
      (t) => t.lines && t.lines.length > 0,
    );
    expect(videoTracks.length).toBeGreaterThanOrEqual(33);

    const trackIds = new Set<string>();
    const questionIds = new Set<string>();

    for (const track of videoTracks) {
      expect(trackIds.has(track.id)).toBe(false);
      trackIds.add(track.id);
      expect(track.lines?.length ?? 0).toBeGreaterThanOrEqual(3);
      expect(track.vocab.length).toBeGreaterThanOrEqual(5);
      expect(track.questions.length).toBeGreaterThanOrEqual(4);
      expect(track.grammarNotes?.length ?? 0).toBeGreaterThanOrEqual(3);
      expect((track.pronunciationTipUz ?? "").length).toBeGreaterThan(15);
      expect(track.videos?.length ?? 0).toBeGreaterThanOrEqual(1);
      for (const q of track.questions) {
        expect(questionIds.has(q.id)).toBe(false);
        questionIds.add(q.id);
        expect(q.options).toContain(q.correct_answer);
      }
      for (const v of track.videos ?? []) {
        expect(Boolean(v.youtubeId) !== Boolean(v.videoUrl)).toBe(true);
        if (v.youtubeId) {
          expect(v.youtubeId).toMatch(/^[A-Za-z0-9_-]{6,20}$/);
        }
        if (v.videoUrl) {
          expect(v.videoUrl.startsWith("/videos/")).toBe(true);
        }
        expect(v.course_url.startsWith("https://")).toBe(true);
      }
    }
  });

  it("ships upgraded /video UI without nested button-in-link or raw emojis, and links from Home/Cmd+K", () => {
    const librarySrc = readFileSync(
      new URL(
        "../components/video-lessons/video-library-client.tsx",
        import.meta.url,
      ),
      "utf8",
    );
    const lessonSrc = readFileSync(
      new URL(
        "../components/video-lessons/video-lesson-client.tsx",
        import.meta.url,
      ),
      "utf8",
    );
    const cleanHomeSrc = readFileSync(
      new URL("../components/home/clean-home.tsx", import.meta.url),
      "utf8",
    );
    const paletteSrc = readFileSync(
      new URL("../components/lummeo/command-palette.tsx", import.meta.url),
      "utf8",
    );

    expect(librarySrc).not.toContain("🎧");
    expect(lessonSrc).not.toContain("🎧");
    for (const src of [librarySrc, lessonSrc]) {
      const linkBlocks = src.match(/<Link\b[\s\S]*?<\/Link>/g) ?? [];
      expect(linkBlocks.length).toBeGreaterThan(0);
      for (const block of linkBlocks) {
        expect(block).not.toContain("<LummeoButton");
        expect(block).not.toContain("<button");
      }
    }

    expect(librarySrc).toContain("VideoCover");
    expect(lessonSrc).toContain("key={active.youtubeId ?? active.videoUrl}");
    expect(lessonSrc).toContain("levelTracks");
    expect(lessonSrc).toContain("darajasidagi boshqa video darslar");
    expect(lessonSrc).toContain("toggleSavedSearchWord");
    expect(lessonSrc).toContain("VideoTestModal");
    expect(lessonSrc).toContain("DialogCinemaStage");
    expect(lessonSrc).toContain("WordStudyPopoverCard");
    expect(lessonSrc).toContain("QoidaTab");
    expect(lessonSrc).toContain("Textarea");
    expect(lessonSrc).toContain("MediaRecorder");

    expect(cleanHomeSrc).toContain('href: "/video"');
    expect(paletteSrc).toContain('href: "/video"');
  });
});
