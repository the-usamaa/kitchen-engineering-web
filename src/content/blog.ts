/** Coded UI copy for the Blog templates (docs/07 voice: short, sentence case, full stop). */
export const blogCopy = {
  archive: {
    label: "Journal",
    heading: ["Kitchen", "know-how", "."] as const,
    lede: "Plain advice on planning, building and running a commercial kitchen in Pakistan.",
    count: { one: "Article", many: "Articles" },
    filterLabel: "Filter by topic",
    all: "All",
    empty: "Nothing here yet.",
    next: "Next",
    prev: "Previous",
    read: "Read the article",
    minutes: (n: number) => `${n} min read`,
  },
  post: {
    toc: "In this article",
    by: "By",
    related: "Keep reading.",
    allPosts: "All articles",
    tags: "Topics",
    share: "Share",
    shareWhatsApp: "WhatsApp",
    copy: "Copy link",
    copied: "Copied",
  },
  cta: {
    heading: ["Planning a", "kitchen", "?"] as const,
    lede: "Tell us what you are cooking and how many covers you serve. We reply the same working day.",
    button: "Message us on WhatsApp",
    archiveMessage: "Hi KE, I read your journal and want to talk about a kitchen.",
    postMessage: (title: string) => `Hi KE, I just read "${title}" and have a question.`,
  },
} as const;
