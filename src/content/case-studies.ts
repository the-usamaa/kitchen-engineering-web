/** Coded UI copy for the Case Studies templates (docs/07 voice: short, sentence case, full stop). */
export const caseStudyCopy = {
  archive: {
    label: "Projects",
    heading: ["Kitchens we've", "built", "."] as const,
    count: { one: "Project", many: "Projects" },
    filterLabel: "Filter by industry",
    all: "All",
    empty: "Project stories are coming soon.",
    next: "Next",
    prev: "Previous",
  },
  study: {
    crumbsHome: "Home",
    labels: {
      first: "The challenge",
      middle: "How we built it",
      last: "The result",
      only: "The project",
    },
    testimonial: {
      heading: "In their words",
      play: "Play the client video",
      videoTitle: "Client testimonial:",
    },
    beforeAfter: {
      label: "Before and after",
      before: "Before",
      after: "After",
      range: "Reveal before or after photo",
    },
    gallery: {
      open: "Open photo",
      close: "Close",
      prev: "Previous photo",
      next: "Next photo",
      viewer: "Photo viewer",
    },
    more: "About this project",
    related: "More kitchens.",
    allProjects: "All projects",
    testimonialBy: "Said by",
  },
  cta: {
    heading: ["Your Kitchen", "Next", ""] as const,
    button: "Message us on WhatsApp",
    archiveMessage: "Hi KE, I saw your projects and want to plan a kitchen.",
    studyMessage: (title: string) =>
      `Hi KE, I'm looking at your ${title} project and want something similar.`,
  },
} as const;
