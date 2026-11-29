import type { CodedPageKey } from "@/config/constants";
import { aboutPage } from "./about";
import { b2bPage } from "./b2b";
import { contactPage } from "./contact";
import { faqsPage } from "./faqs";
import { homePage } from "./home";
import {
  coldRoomsPage,
  designPage,
  ductingPage,
  fabricationPage,
  maintenancePage,
  posPage,
  ventilationPage,
} from "./service";
import { servicesPage } from "./services";
import { privacyPage } from "./privacy";
import { termsPage } from "./terms";
import type { CodedPage } from "./types";

/** Each static page's coded component, by its `pages.key`. */
export const CODED_PAGES: Record<CodedPageKey, CodedPage> = {
  home: homePage,
  about: aboutPage,
  services: servicesPage,
  b2b: b2bPage,
  "service-cold-rooms": coldRoomsPage,
  "service-design": designPage,
  "service-fabrication": fabricationPage,
  "service-ventilation": ventilationPage,
  "service-ducting": ductingPage,
  "service-maintenance": maintenancePage,
  "service-pos": posPage,
  contact: contactPage,
  faqs: faqsPage,
  privacy: privacyPage,
  terms: termsPage,
};
