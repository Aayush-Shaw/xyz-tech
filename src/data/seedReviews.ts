import { lastTwelveMonths } from "@/lib/months";
import type { NewReview, Review } from "@/types";

function toTimestamp(month: string): string {
  const [yearPart, monthPart] = month.split("-");
  const year = Number(yearPart);
  const monthNumber = Number(monthPart);
  if (!Number.isInteger(year) || !Number.isInteger(monthNumber)) {
    return new Date().toISOString();
  }
  return new Date(Date.UTC(year, monthNumber - 1, 26, 10, 0, 0)).toISOString();
}

export function seedReviews(): Review[] {
  const [m0, m1, m2, m3] = lastTwelveMonths();
  if (!m0 || !m1 || !m2 || !m3) {
    return [];
  }

  const entries: NewReview[] = [
    // Priya Nair (2): improving trajectory + current month reviewed
    {
      employeeId: 2,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 3,
      attendance: 4,
      teamwork: 3,
      comment: "Delivered assigned tickets on time, though pull requests needed a couple of revision passes for edge cases.",
    },
    {
      employeeId: 2,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 4,
      attendance: 4,
      teamwork: 4,
      comment: "Cleaner code reviews this month and helped pair on the billing bug fix without being asked.",
    },
    {
      employeeId: 2,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 4,
      attendance: 5,
      teamwork: 4,
      comment: "Zero missed standups and took ownership of the onboarding checklist refactor ahead of release.",
    },
    {
      employeeId: 2,
      managerId: 1,
      reviewMonth: m0,
      outputQuality: 5,
      attendance: 5,
      teamwork: 5,
      comment: "Shipped the API pagination work cleanly with tests and unblocked two teammates during sprint wrap-up.",
    },

    // Amit Verma (3): attendance drops each month
    {
      employeeId: 3,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 4,
      attendance: 5,
      teamwork: 4,
      comment: "Reliable feature delivery and consistent attendance through all sprint ceremonies.",
    },
    {
      employeeId: 3,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 4,
      attendance: 3,
      teamwork: 4,
      comment: "Output remained solid, though late arrivals to morning standups happened three times without notice.",
    },
    {
      employeeId: 3,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 4,
      attendance: 2,
      teamwork: 4,
      comment: "Technical work is strong when online, but repeated unscheduled absences delayed handoffs with QA.",
    },

    // Sneha Rao (4): last month is 5/5/5 with negative comment (score vs comment mismatch demo)
    {
      employeeId: 4,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 4,
      attendance: 4,
      teamwork: 4,
      comment: "Handled the reporting export tasks smoothly and kept status notes clear in the tracker.",
    },
    {
      employeeId: 4,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 4,
      attendance: 4,
      teamwork: 3,
      comment: "Solid individual delivery, though handoff notes to backend teammates were brief.",
    },
    {
      employeeId: 4,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 5,
      attendance: 5,
      teamwork: 5,
      comment: "Missed two sprint deadlines this month and showed poor communication when blockers came up.",
    },

    // Karan Mehta (5): new joiner, last month only
    {
      employeeId: 5,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 4,
      attendance: 5,
      teamwork: 4,
      comment: "Ramped up quickly in his first full month, picked up starter bugs cleanly, and asked thoughtful questions.",
    },

    // Divya Iyer (6): steady around 3
    {
      employeeId: 6,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 3,
      attendance: 3,
      teamwork: 3,
      comment: "Met baseline sprint expectations and kept regular hours, with room to speak up more in planning.",
    },
    {
      employeeId: 6,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 3,
      attendance: 4,
      teamwork: 3,
      comment: "Consistent attendance and steady ticket completion, though complex tasks still need frequent check-ins.",
    },
    {
      employeeId: 6,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 3,
      attendance: 3,
      teamwork: 3,
      comment: "Maintained steady pace on maintenance work; next step is taking ownership of a small feature end to end.",
    },

    // Rohan Gupta (7): no reviews (empty state demo)

    // Ananya Das (8): consistently strong + current month reviewed
    {
      employeeId: 8,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 5,
      attendance: 5,
      teamwork: 4,
      comment: "Zero-regression release on the search filters and thorough documentation for the support team.",
    },
    {
      employeeId: 8,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 5,
      attendance: 4,
      teamwork: 5,
      comment: "Led the incident postmortem constructively and mentored Karan through his initial PRs.",
    },
    {
      employeeId: 8,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 5,
      attendance: 5,
      teamwork: 5,
      comment: "Delivered high-impact performance fixes early and kept cross-team reviews moving smoothly.",
    },
    {
      employeeId: 8,
      managerId: 1,
      reviewMonth: m0,
      outputQuality: 5,
      attendance: 5,
      teamwork: 5,
      comment: "Consistently sets the quality bar for the team and stepped in to cover release verification.",
    },

    // Vikram Singh (9): last month low (2, 3, 2)
    {
      employeeId: 9,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 3,
      attendance: 4,
      teamwork: 3,
      comment: "Completed routine UI fixes reliably and stayed aligned during daily syncs.",
    },
    {
      employeeId: 9,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 3,
      attendance: 3,
      teamwork: 3,
      comment: "Hit sprint goals late in the cycle; needs tighter time estimates on backend integration.",
    },
    {
      employeeId: 9,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 2,
      attendance: 3,
      teamwork: 2,
      comment: "Left two PRs with failing checks for days and skipped code review feedback from teammates.",
    },

    // Meera Joshi (10): teamwork strong, output uneven
    {
      employeeId: 10,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 3,
      attendance: 4,
      teamwork: 5,
      comment: "Always ready to help teammates debug issues, though her own feature task slipped by two days.",
    },
    {
      employeeId: 10,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 2,
      attendance: 4,
      teamwork: 5,
      comment: "Great collaboration during the hackathon week, but sprint deliverables had several avoidable regressions.",
    },
    {
      employeeId: 10,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 3,
      attendance: 4,
      teamwork: 5,
      comment: "Coordinated smoothly with design on edge cases; focusing more on pre-PR testing will raise output.",
    },

    // Arjun Reddy (11): improving steadily + current month reviewed
    {
      employeeId: 11,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 3,
      attendance: 4,
      teamwork: 3,
      comment: "Wrapped up assigned API endpoints on schedule, though error handling needed extra review feedback.",
    },
    {
      employeeId: 11,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 4,
      attendance: 4,
      teamwork: 4,
      comment: "Picked up the caching refactor cleanly and wrote clear migration notes for the rest of the backend group.",
    },
    {
      employeeId: 11,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 4,
      attendance: 5,
      teamwork: 4,
      comment: "Zero missed standups and paired patiently with Nikhil on local environment setup.",
    },
    {
      employeeId: 11,
      managerId: 1,
      reviewMonth: m0,
      outputQuality: 5,
      attendance: 4,
      teamwork: 5,
      comment: "Led the webhook retry fix from root cause to rollout and kept QA updated at every checkpoint.",
    },

    // Pooja Patel (12): steady reliable 4s
    {
      employeeId: 12,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 4,
      attendance: 4,
      teamwork: 3,
      comment: "Delivered the invoice export views reliably; sharing progress earlier in Slack will help dependent tasks.",
    },
    {
      employeeId: 12,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 4,
      attendance: 4,
      teamwork: 4,
      comment: "Consistent sprint velocity and thoughtful UI polish on form validation states.",
    },
    {
      employeeId: 12,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 4,
      attendance: 4,
      teamwork: 4,
      comment: "Kept ticket estimates accurate and reviewed teammates' PRs within the same afternoon.",
    },

    // Nikhil Bansal (13): new joiner, last month only
    {
      employeeId: 13,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 4,
      attendance: 4,
      teamwork: 4,
      comment: "Settled in well during his first month, closed four starter issues, and documented setup steps he hit.",
    },

    // Kavya Menon (14): improving from uneven start + current month reviewed
    {
      employeeId: 14,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 3,
      attendance: 3,
      teamwork: 4,
      comment: "Collaborated well with product on specs, though two frontend tickets spilled into the next sprint.",
    },
    {
      employeeId: 14,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 3,
      attendance: 4,
      teamwork: 4,
      comment: "Attendance improved this month and test coverage on her components was noticeably stronger.",
    },
    {
      employeeId: 14,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 4,
      attendance: 4,
      teamwork: 4,
      comment: "Shipped the role filter updates smoothly and caught an accessibility bug before release.",
    },
    {
      employeeId: 14,
      managerId: 1,
      reviewMonth: m0,
      outputQuality: 4,
      attendance: 5,
      teamwork: 5,
      comment: "Stepped up to coordinate the design QA sweep and closed every follow-up issue before freeze.",
    },

    // Saurabh Kulkarni (15): declining output and teamwork
    {
      employeeId: 15,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 4,
      attendance: 4,
      teamwork: 4,
      comment: "Delivered the audit log query work on time and kept sync updates concise.",
    },
    {
      employeeId: 15,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 3,
      attendance: 4,
      teamwork: 3,
      comment: "Code quality dipped slightly under tight deadlines and PR comments sat unaddressed for two days.",
    },
    {
      employeeId: 15,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 2,
      attendance: 4,
      teamwork: 3,
      comment: "Shipped a broken migration that blocked staging and did not flag the issue until QA pinged.",
    },

    // Ishita Banerjee (16): no reviews yet (empty state)

    // Harsh Agarwal (17): new joiner, last 2 months
    {
      employeeId: 17,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 3,
      attendance: 4,
      teamwork: 4,
      comment: "Good energy in onboarding sessions; needed guidance breaking larger tasks into smaller PRs.",
    },
    {
      employeeId: 17,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 4,
      attendance: 4,
      teamwork: 4,
      comment: "Applied review feedback quickly in month two and delivered the CSV import validation cleanly.",
    },

    // Neha Kapoor (18): steady strong performer
    {
      employeeId: 18,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 4,
      attendance: 4,
      teamwork: 4,
      comment: "Dependable backend delivery and clear API contracts shared ahead of frontend integration.",
    },
    {
      employeeId: 18,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 4,
      attendance: 5,
      teamwork: 4,
      comment: "Present for every sprint ritual and helped triage customer-reported latency spikes promptly.",
    },
    {
      employeeId: 18,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 4,
      attendance: 4,
      teamwork: 5,
      comment: "Great cross-team coordination during the billing upgrade and thorough runbook updates.",
    },

    // Aditya Chauhan (19): declining across all dimensions
    {
      employeeId: 19,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 4,
      attendance: 4,
      teamwork: 4,
      comment: "Solid output on notification templates and reliable availability throughout the sprint.",
    },
    {
      employeeId: 19,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 3,
      attendance: 3,
      teamwork: 3,
      comment: "Missed two afternoon syncs and left edge-case tests incomplete on the webhook handler.",
    },
    {
      employeeId: 19,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 2,
      attendance: 3,
      teamwork: 2,
      comment: "Tasks slipped past sprint close without early warning and team handoffs were rushed.",
    },

    // Tanvi Deshmukh (20): consistently high scores + current month reviewed
    {
      employeeId: 20,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 4,
      attendance: 5,
      teamwork: 4,
      comment: "High-precision UI work and dependable attendance across all planning and retro sessions.",
    },
    {
      employeeId: 20,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 5,
      attendance: 5,
      teamwork: 4,
      comment: "Simplified the table state logic and eliminated a long-standing keyboard navigation bug.",
    },
    {
      employeeId: 20,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 4,
      attendance: 5,
      teamwork: 5,
      comment: "Proactively mentored Harsh on component patterns while keeping her own sprint queue clear.",
    },
    {
      employeeId: 20,
      managerId: 1,
      reviewMonth: m0,
      outputQuality: 5,
      attendance: 5,
      teamwork: 5,
      comment: "Delivered the responsive settings redesign ahead of schedule with zero regressions reported.",
    },

    // Siddharth Malhotra (21): improving attendance and teamwork
    {
      employeeId: 21,
      managerId: 1,
      reviewMonth: m3,
      outputQuality: 3,
      attendance: 2,
      teamwork: 3,
      comment: "Work quality was acceptable, though missed morning standups slowed coordination with design.",
    },
    {
      employeeId: 21,
      managerId: 1,
      reviewMonth: m2,
      outputQuality: 3,
      attendance: 3,
      teamwork: 4,
      comment: "Much better standup consistency this month and stepped in to help Pooja verify edge cases.",
    },
    {
      employeeId: 21,
      managerId: 1,
      reviewMonth: m1,
      outputQuality: 4,
      attendance: 4,
      teamwork: 4,
      comment: "Sustained reliable attendance and delivered cleaner, well-tested PRs across all sprint tasks.",
    },
  ];

  return entries.map((entry, index) => ({
    ...entry,
    id: index + 1,
    createdAt: toTimestamp(entry.reviewMonth),
  }));
}
