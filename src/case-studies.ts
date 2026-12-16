import type { Project } from './content'
import { lifeCalendarViewUrl } from './portfolio/data'
import falckHero from './assets/case-studies/falck-splash.webp'
import falckBookings from './assets/case-studies/falck-bookings.webp'
import falckTracking from './assets/case-studies/falck-tracking.webp'
import falckFeedback from './assets/case-studies/falck-feedback.webp'
import falckWorkshop from './assets/case-studies/falck-workshop.webp'
import falckCompetitors from './assets/case-studies/falck-competitors.webp'
import falckDesign from './assets/case-studies/falck-design.webp'
import falckCancel from './assets/case-studies/falck-cancel.webp'
import falckGuide from './assets/case-studies/falck-guide.webp'
import sevenHero from './assets/case-studies/7n-splash.webp'
import sevenProcess from './assets/case-studies/7n-process.webp'
import sevenPersonas from './assets/case-studies/7n-personas.webp'
import sevenCompetitors from './assets/case-studies/7n-competitors.webp'
import sevenDesign from './assets/case-studies/7n-design.webp'
import sevenTutorial from './assets/case-studies/7n-tutorial.webp'
import sevenCard from './assets/case-studies/7n-card.webp'
import sevenScreen1 from './assets/case-studies/7n-screen1.webp'
import sevenScreen2 from './assets/case-studies/7n-screen2.webp'
import sevenScreen3 from './assets/case-studies/7n-screen3.webp'
import zoneHero from './assets/case-studies/zone-hero.webp'
import zonePersonas from './assets/case-studies/air-personas.webp'
import zoneBenchmark from './assets/case-studies/air-benchmark.webp'
import zoneExisting from './assets/case-studies/air-existing.webp'
import zoneScreen1 from './assets/case-studies/air-screen1.webp'
import zoneScreen2 from './assets/case-studies/air-screen2.webp'
import zoneScreen3 from './assets/case-studies/air-screen3.webp'
import mydarizeUpload from './assets/case-studies/mydarize-upload.png'
import mydarizeSplash from './assets/case-studies/mydarize-splash.webp'
import mydarizeUploading from './assets/case-studies/mydarize-uploading.png'
import mydarizeParsing from './assets/case-studies/mydarize-parsing.png'
import mydarizeSuccess from './assets/case-studies/mydarize-success.png'
import mydarizeNotifications from './assets/case-studies/mydarize-notifications.png'
import mydarizeStates from './assets/case-studies/mydarize-states.png'
import calendarHero from './assets/case-studies/mycalendar-splash.webp'
import rossmannHero from './assets/case-studies/rossmann-splash.webp'
import rossmannIdentify from './assets/case-studies/rossmann-identify.webp'
import rossmannGiftList from './assets/case-studies/rossmann-gift-list.webp'
import rossmannLoyalCustomer from './assets/case-studies/rossmann-loyal-customer.webp'
import rossmannConfirm from './assets/case-studies/rossmann-confirm.webp'
import rossmannDesignReview from './assets/case-studies/rossmann-design-review.webp'
import rossmannExistingSystem from './assets/case-studies/rossmann-existing-system.webp'
import rossmannStoreResearch from './assets/case-studies/rossmann-store-research.webp'
import rossmannMockups from './assets/case-studies/rossmann-mockups.webp'
import rossmannSketches from './assets/case-studies/rossmann-sketches.webp'

type CaseImage = { src: string; alt: string; caption?: string }
type CaseSection = { phase: string; title: string; body: string; findings?: string[]; images?: CaseImage[] }
type CaseStudy = { title: string; role: string; hero: CaseImage; prototype?: string; live?: { href: string; label: string }; sections: CaseSection[] }

export const caseStudies: Partial<Record<Project, CaseStudy>> = {
  mycalendar: {
    title: 'From first scaffold to live in a day: building Life Calendar with AI coding agents',
    role: 'Kacper Borowiec-Herej — Product owner and builder, independent project · December 2026',
    live: { href: lifeCalendarViewUrl, label: 'Open the calendar (view only)' },
    hero: { src: calendarHero, alt: '“Scaffold to live in one day”: a smiling robot with a tiny heatmap on its chest, the Life Calendar year view (January to August) with days shaded teal by how much was logged, and a “Live and in daily use” badge' },
    sections: [
      {
        phase: 'Problem', title: 'A year of small habits, with nowhere to see them',
        body: 'I wanted one place to log the things I try to do every day — creative coding, audiobooks, movie making, creative work, push-ups, pull-ups, sit-ups and 10,000 steps — and to see the whole year at a glance. It had to be quick enough to fill in from my phone every evening, and honest enough that the record meant something.',
      },
      {
        phase: 'Approach', title: 'Product owner first, AI agents as the team',
        body: 'I treated it like any product I own: define the outcome, set the rules, cut scope, review every change. AI coding agents from Anthropic (Claude) and OpenAI wrote the code in small, reviewable commits; I decided what to build, checked each step against the behaviour I wanted and kept tests, linting and a production build as the bar for every change. The working app went from first scaffold to live on its own domain in a single day.',
      },
      {
        phase: 'Design', title: 'A heatmap for the year, a single form for the day',
        body: 'The home screen is the whole year: twelve month cards with Monday-start weeks, where each day is shaded by how much I did. Tapping a day opens one form with activities, exercise counts and a note, saved with a single “Save the Day” button.',
        findings: [
          'Shading grows with the number of activities and the total repetitions, so a light day still shows up and a big day stands out.',
          'Today is outlined, and future days are faded so the year shows progress rather than empty space.',
          'The form uses a native dialog, so focus, Escape and the background are handled consistently on desktop and mobile.',
        ],
      },
      {
        phase: 'Delivery', title: 'Shipping to a real domain',
        body: 'The app runs on Firebase Hosting with Google sign-in and Firestore on the free tier, behind its own subdomain.',
      },
      {
        phase: 'Outcome', title: 'A tool I use every day',
        body: 'I log in Life Calendar daily and share it with friends and family.',
      },
    ],
  },
  rossmann: {
    title: 'Giving loyal customers more, without reinventing store workflows',
    role: 'UX / Product Designer — Rossmann · 2023',
    hero: { src: rossmannHero, alt: '“Gifts for loyal customers”: a smiling gift box with sparkles and three Rossmann phone screens for identifying a customer, confirming a gift and choosing from the gift list' },
    sections: [
      {
        phase: 'Problem', title: 'A simple gift, a complex operation',
        body: "Rossmann wanted to recognise loyal customers with a large promotional gift campaign. Customers could provide their phone number while shopping, and employees could give them a gift alongside their purchases. Behind that gesture, the business needed to record which gifts were given out, track stock and understand activity across stores. The workflow had to fit around existing checkout, customer-data and inventory systems.",
      },
      {
        phase: 'Role', title: 'Finding where the new feature belonged',
        body: "During a short, multi-month engagement, I researched store operations and designed a gift-management feature within Rossmann's internal application. I worked with the Rossmann product owner, developers and testers across the relevant products to understand the problem, map the process and develop the designs.",
      },
      {
        phase: 'Research', title: 'Learning how employees already worked',
        body: "I visited local stores to understand how employees managed stock, moved around the shop and used their inventory-management touch devices. My research materials also covered checkout, self-checkout and the customer app, providing context for the wider shopping journey. Employees already had established ways of ordering and managing products. Giving them another responsibility was unavoidable, but making them learn an entirely new interaction pattern wasn't. I used familiar inventory patterns and the existing design system as the starting point.",
        images: [
          { src: rossmannExistingSystem, alt: 'In-store research photographs of the existing handheld inventory system, with screen details blurred', caption: 'Existing store workflows observed during research; screen details obscured' },
          { src: rossmannStoreResearch, alt: 'Research photographs of store equipment, stock and checkout screens with screen details obscured', caption: 'Store and checkout context; screen details obscured' },
        ],
      },
      {
        phase: 'Process', title: 'Connecting the customer journey to store operations',
        body: 'I mapped the gift-giving process across checkout, customer data, inventory and the internal store-operations platform. The aim was to understand how customer recognition, gift selection and stock tracking fit together, including the handoffs between systems, and make the new task feel like part of the work employees already did.',
        images: [
          { src: rossmannSketches, alt: 'Hand-drawn explorations of customer identification and a gift prompt at checkout', caption: 'Early sketches exploring customer identification and the checkout journey' },
        ],
      },
      {
        phase: 'Design', title: 'Exploring and testing familiar interactions',
        body: "I sketched flows and created early mockups for opening the gift feature, identifying a customer and confirming a gift. I also explored different ways to display and select gifts, including list and tile layouts with different selection controls. I proposed flows based on what I had learned in stores, and we tested them with store employees. Rossmann's product owner and team chose the final direction together.",
        images: [
          { src: rossmannMockups, alt: 'Early mockups of the store menu, customer phone-number entry and gift confirmation', caption: 'Early mockups: opening the feature, identifying a customer and issuing a gift' },
          { src: rossmannGiftList, alt: 'Gift-selection design showing a list of gifts and an issue-gifts button', caption: 'A gift-selection screen from the design' },
        ],
      },
      {
        phase: 'Review', title: 'Making the details visible',
        body: 'Design review notes highlighted practical details: showing the keyboard when the identification field is active, adding an error state, explaining how to scan a gift and improving the contrast of the loyal-customer label. The annotated screens made these questions visible during iteration.',
        images: [
          { src: rossmannDesignReview, alt: 'Annotated customer identification design with a note requesting the keyboard when the input is active', caption: 'Design review: showing the keyboard for an active input' },
        ],
      },
      {
        phase: 'Solution', title: 'A gift workflow inside the existing app',
        body: 'The team built a gift-management capability inside the existing inventory application. The designs show how an employee can identify a customer, select or scan a gift and confirm its issue. The feature connected gift records with the systems needed for inventory tracking and reporting. In a later phase, stores could also order gifts to meet their needs.',
        images: [
          { src: rossmannIdentify, alt: 'Customer identification screen with a field for a card or phone number and an option for a customer without the app', caption: 'Identify the customer' },
          { src: rossmannLoyalCustomer, alt: 'Customer gift screen with a loyalty marker, gift list and gift-history tab', caption: 'Review available gifts' },
          { src: rossmannConfirm, alt: 'Confirmation dialog for issuing a selected gift', caption: 'Confirm the gift' },
        ],
      },
      {
        phase: 'Outcome', title: 'Hundreds of thousands of gifts',
        body: "The system was introduced, and Rossmann's product owner reported that hundreds of thousands of gifts were given out. The campaign added a task to employees' already demanding work; the design opportunity was to respect their existing routines and fit that task into the way the shop actually worked.",
      },
    ],
  },
  mydarize: {
    title: 'Presenting candidates to clients 5× faster at Darize',
    role: 'Kacper Borowiec-Herej — Product Owner & Product Designer, myDarize · 7 December 2026',
    hero: { src: mydarizeSplash, alt: '“5× faster to the client”: a smiling calendar with four days crossed out and one ticked, the myDarize Parse CV dialog, a finished CV card and a “Ready for the client” badge' },
    sections: [
      {
        phase: 'Problem', title: 'Losing sales to faster competitors',
        body: "Recruiters at Darize present candidates to clients with a branded CV built in myDarize. Speed matters: 60% of lost sales went to competitors who delivered faster. Yet it took five days from inviting a verified candidate to presenting them to a client. New applicants waited for an invitation and a manually created contact record before they could start. Candidates who already had a CV then had to retype it field by field.",
      },
      {
        phase: 'Approach', title: 'Looking beyond the CV editor',
        body: 'I joined myDarize as a designer and later became its Product Owner, responsible for the roadmap, backlog and releases. On this initiative I defined the problem, designed the solution, facilitated the work with engineers and the recruitment team, and tested the result. The brief was a better CV editor. Recruiter interviews and Power BI data on the time from invitation to client presentation showed that faster typing alone would leave the manual setup in place, so I made the case to remove both delays.',
      },
      {
        phase: 'Solution', title: 'A rule, an AI draft and a human decision',
        body: "Creating a contact record follows a fixed rule, so myDarize now creates it automatically for new applicants in the recruitment workflow: no AI was needed. CVs vary in layout and wording, so AI turns an uploaded CV into a structured draft. How a candidate's experience is presented is a judgment call, so candidates review and correct the imported fields before the CV goes to their recruiter.",
        images: [
          { src: mydarizeUpload, alt: 'CV upload dialog with guidance for choosing a suitable PDF', caption: 'Choosing a CV to import' },
          { src: mydarizeUploading, alt: 'CV list showing a file upload in progress', caption: 'Uploading a CV' },
        ],
      },
      {
        phase: 'Design', title: 'The import flow, state by state',
        body: 'Parsing takes time and can fail, so I designed for the states a candidate might encounter rather than just the happy path. A status ribbon and notification let candidates keep working while parsing runs, and explain what happens when it succeeds or fails.',
        findings: [
          'Before import, candidates can start from an existing CV and see guidance on choosing a suitable PDF.',
          'The interface confirms when upload starts and shows parsing progress. Cancellation requires confirmation.',
          'Success and failure states offer a next step, while the notification panel keeps a record of each parse.',
          'Only one CV can be parsed at a time; the interface explains this when parsing is already in progress.',
        ],
        images: [
          { src: mydarizeParsing, alt: 'CV parsing in progress with status ribbon and explanation that only one CV can be parsed at a time', caption: 'Parsing in progress' },
          { src: mydarizeSuccess, alt: 'Successful parsing status and notification on the CV list', caption: 'Success and notification' },
          { src: mydarizeNotifications, alt: 'Parsing success and failure notifications alongside a progress state', caption: 'Notifications and progress' },
          { src: mydarizeStates, alt: 'Desktop and mobile parsing ribbon designs for progress, success and failure', caption: 'Desktop and mobile status states' },
        ],
      },
      {
        phase: 'Learning', title: 'Protecting work after import',
        body: 'Recruiters reported that re-importing a CV could overwrite edits made after the first import. I prioritised a safeguard: save time on the first draft and protect the work people do afterwards.',
      },
      {
        phase: 'Outcome', title: 'Ready for the client in a day',
        body: 'Interview, CV creation and sending to the client now fit into one day instead of five: a 5× faster path to the client. With an imported draft to review instead of a CV to recreate, hands-on CV work fell from 40 minutes to 5. Import adoption reached 70%. Both times were measured in Power BI.',
      },
      {
        phase: 'Reflection', title: 'Match the approach to the step',
        body: 'If a task follows a rule, automate it. If the input varies, as CVs do, use AI to produce a draft people can work from. If the outcome depends on judgment, keep a person in control. Start where people wait or repeat work, and judge the technology by what it changes for the business: here, how quickly a candidate reaches a client.',
      },
    ],
  },
  falk: {
    title: 'Uber for Ambulance',
    role: 'UX Designer — Falck Private Ambulance Services · 2022',
    hero: { src: falckHero, alt: '“Uber for Ambulance”: a smiling ambulance and three Falck app screens for bookings, live driver tracking and ride feedback' },
    prototype: 'https://www.figma.com/proto/eqGwTOs6WdPwMSsl6l4v1u/Falk-Prototype?kind=proto&node-id=1-1972&scaling=min-zoom',
    sections: [
      {
        phase: 'Problem', title: 'Patients had no way to track their ambulance',
        body: "Falck is a provider of private ambulance services — helping people travel to and from hospital. To get any information about their visit or the status of their car, patients had to call a special number and wait for a phone operator. In the world of Uber, Amazon, and other instant services, this left a lot of room for improvement.",
      },
      {
        phase: 'Solution', title: 'An Uber-like experience for private ambulances',
        body: 'A mobile app putting patients in control — all bookings visible in one place, real-time driver tracking with arrival estimates, and a feedback loop after each ride.',
        images: [
          { src: falckBookings, alt: 'Bookings screen', caption: 'All bookings' },
          { src: falckTracking, alt: 'Driver tracking screen', caption: 'Live tracking' },
          { src: falckFeedback, alt: 'Feedback screen', caption: 'Feedback' },
        ],
      },
      {
        phase: 'Define', title: 'Collecting requirements through a design workshop',
        body: 'To understand the project scope and client expectations I facilitated a design workshop — running discussions, writing user stories, and prioritising the most important areas for MVP. The output directly shaped what we built first.',
        images: [{ src: falckWorkshop, alt: 'Design workshop photos' }],
      },
      {
        phase: 'Research', title: 'Competitor analysis',
        body: "Although Falck doesn't compete with Uber, the user mental model is very similar. I reviewed Uber, Lyft, Grab, Dott, and Lime to understand patterns users already know — and identify what we could borrow to reduce learning curve.",
        images: [{ src: falckCompetitors, alt: 'Competitor analysis' }],
      },
      {
        phase: 'Design', title: 'Designing and iterating in Figma',
        body: "After the workshop and research I moved into design. Using Figma's comments feature we collaborated asynchronously to address issues — after a few iterations, we were ready for user testing.",
        images: [{ src: falckDesign, alt: 'Figma design overview' }],
      },
      {
        phase: 'Research', title: '5 user interviews, 4 key findings',
        body: 'I set up 5 one-hour interviews with people from the target group. Each session revealed gaps that led to concrete design changes:',
        findings: [
          'Explicit booking info needed. Users wanted clear, upfront information about their current booking status.',
          'Unclear entry point. Users didn’t know what to do first. Adding colour and a prominent “main button” on the card solved this.',
          'Cancel confusion. Users didn’t understand what cancelling a booking meant — or that it wouldn’t cancel their hospital appointment. Added a help text and confirmation prompt.',
          'Button overload. Square buttons with unclear labels confused users. Changed to standard secondary buttons with icons and more deliberate labels.',
        ],
        images: [{ src: falckCancel, alt: 'Cancel booking design iteration' }],
      },
      {
        phase: 'Delivery', title: 'Handing off to the dev team',
        body: 'While we talked constantly throughout the design phase, I organised a formal handoff meeting to establish exactly what the devs needed to start building. I created a Design Guide covering typography, colours, buttons, grid, input types, loaders, and error states.',
        images: [{ src: falckGuide, alt: 'Design guide' }],
      },
      {
        phase: 'Outcome', title: 'A dev-ready mobile experience',
        body: "Delivered a fully tested, dev-ready mobile experience that replaced a phone-operator bottleneck with a self-serve tracking app — bringing Falck's patient experience in line with modern on-demand services.",
      },
    ],
  },
  'time-reporting': {
    title: 'Self Invoicing Platform',
    role: 'Senior UX Designer — 7N Consulting · 2021 – present',
    hero: { src: sevenHero, alt: '“Self invoicing platform”: a smiling receipt with a paid tick and three 7N screens for monthly reports, hours and expenses, and the invoice summary' },
    sections: [
      {
        phase: 'Problem', title: 'Finance was drowning in manual invoices',
        body: 'Each month the finance department faced the enormous task of collecting invoices from every consultant — checking for errors, comparing against contracts, troubleshooting issues, and still delivering payments on time. Excels, financial platforms, and paper documents all in the mix. Too often, finance had to work overtime just to ensure consultants got paid.',
      },
      {
        phase: 'Solution', title: 'Automate the entire payment loop',
        body: 'A self-service interface where consultants register their hours and expenses. Smart logic calculates rates from digital contracts, generates invoices automatically, and routes everything for approval — giving control back to users and freeing finance for higher-value work.',
        findings: [
          'Consultants report hours and expenses directly in the platform.',
          'Automated rate and expense calculations from digital contracts.',
          'Invoice tracking, payment history, and error notifications in one place.',
          'Finance redirected from manual work to more strategic projects.',
        ],
      },
      {
        phase: 'Research', title: 'Mapping the whole process first',
        body: 'I set up interviews with representatives from every department — finance, support, IT, consultants, and C-level. The output was a process graph that made the full invoice lifecycle visible to the entire team for the first time.',
        images: [{ src: sevenProcess, alt: 'Invoice process flow diagram' }],
      },
      {
        phase: 'Research', title: 'Personas across consultant types',
        body: 'Interviews revealed that consultants report work very differently depending on contract type and seniority. Three personas helped communicate this complexity to stakeholders and shaped requirements for each user type.',
        images: [{ src: sevenPersonas, alt: 'Consultant user personas' }],
      },
      {
        phase: 'Research', title: 'Exploring existing solutions',
        body: 'I reviewed existing invoicing and billing platforms to identify established patterns, ask better questions in stakeholder sessions, and avoid reinventing what users already understand.',
        images: [{ src: sevenCompetitors, alt: 'Invoicing and billing competitor analysis' }],
      },
      {
        phase: 'Design', title: 'Design Sprint → iterations → testing',
        body: 'The design phase opened with a Design Sprint alongside stakeholders and dev representatives — establishing user goals and system constraints. Quick sketches evolved into wireframes, then high-fidelity screens, each round validated before moving on.',
        images: [{ src: sevenDesign, alt: 'Design process: sketches, wireframes and screens' }],
      },
      {
        phase: 'Testing + Improvements', title: '7 users · 5 tasks · 2 key fixes',
        body: 'Final designs were tested in 1.5-hour sessions with 7 end users — walking through their real invoicing process and completing structured tasks. Two clear patterns drove changes:',
        findings: [
          'Mandatory tutorial removed. The onboarding tutorial proved unhelpful — replaced with better inline documentation and contextual access to billing process info.',
          'Improved card design. Users confused current and past billing periods, submitting reports for the wrong month. The redesigned card view significantly reduced related support cases.',
        ],
        images: [
          { src: sevenTutorial, alt: 'Tutorial screens removed' },
          { src: sevenCard, alt: 'Card redesign before and after' },
        ],
      },
      {
        phase: 'Final product', title: 'The shipped experience',
        body: 'Three core flows: reporting hours and expenses, reviewing a billing summary before submission, and tracking all active billing periods at a glance.',
        images: [
          { src: sevenScreen1, alt: 'Report hours screen', caption: 'Report hours' },
          { src: sevenScreen2, alt: 'Billing summary screen', caption: 'Review summary' },
          { src: sevenScreen3, alt: 'Billing periods screen', caption: 'Billing periods' },
        ],
      },
      {
        phase: 'Outcome', title: 'A self-serve platform',
        body: 'Replaced a manual, error-prone invoice pipeline with a self-serve platform that automates calculations, removes bottlenecks, and gives consultants and finance full visibility — freeing the finance team for work that actually requires their expertise.',
      },
    ],
  },
  zone: {
    title: 'ZONE — Improving Air Quality in Poland',
    role: 'UX Designer — Air Quality Initiative · 2020',
    hero: { src: zoneHero, alt: 'ZONE air quality app project overview' },
    sections: [
      {
        phase: 'Problem', title: '“It takes too long to fill out the form!”',
        body: 'ZONE is a mobile app used by chimney sweepers to collect detailed data about buildings — insulation quality, heating systems, fuel types, and thermal efficiency. Local institutions use this data to implement targeted solutions for air quality problems: subsidies for solar panels, better heating systems, fuel changes, and more. The existing form was slow, confusing, and frustrating for the people using it in the field.',
      },
      {
        phase: 'Solution', title: 'Making the form perform — superfast',
        body: 'The redesigned experience removes every unnecessary step and transforms form-filling into a fast, almost satisfying process.',
        findings: [
          'Mental model alignment. App structure mirrors how chimney sweepers actually operate in the real world — from building to building, floor to floor.',
          'One click, one step. Every tap moves the user forward. Confirmations and dropdowns removed from the flow entirely.',
          'Pleasurable experience. Minimalistic visuals and satisfying micro-animations make repetitive data entry feel rewarding, not draining.',
        ],
      },
      {
        phase: 'Research', title: 'Understanding users in the field',
        body: "I conducted five in-depth interviews with chimney sweepers — discussing their daily routines, where and when the app was used, and the workarounds they had developed to cope with the form's friction. We walked through their tasks together so I could observe exactly where they struggled.",
        images: [{ src: zonePersonas, alt: 'User personas for the ZONE app' }],
      },
      {
        phase: 'Research', title: 'Finding inspiration in unexpected places',
        body: 'I looked outside the category for solutions to the speed and delight problem. “Reflectly” had cracked the code on making information entry feel fluid and almost therapeutic. “Typeform” showed how progressive disclosure and one-question-at-a-time thinking removes cognitive load. Both became key references for the ZONE redesign.',
        images: [{ src: zoneBenchmark, alt: 'Benchmark: Reflectly and Typeform' }],
      },
      {
        phase: 'Research', title: 'Mapping the existing solution',
        body: 'With no existing documentation for the project, I built a detailed map of the current web and mobile experience — annotating every screen with UX observations, friction points, and missed opportunities. This gave the team a shared view of what needed to change and why.',
        images: [{ src: zoneExisting, alt: 'Existing solution analysis with UX annotations' }],
      },
      {
        phase: 'Testing', title: '5 chimney sweepers · 1-hour sessions each',
        body: 'Finalized designs were tested with five chimney sweepers who agreed to structured one-hour sessions. Each participant was asked to submit a full building report using the redesigned flow — the same task they perform daily. The sessions confirmed the redesign significantly reduced time-on-task and eliminated the most common errors from the original form.',
      },
      {
        phase: 'Final product', title: 'The shipped experience',
        body: 'Three key moments in the new flow: building selection from an inventory list, choosing the number of floors with a single tap, and a visual 3D picker for building shape — replacing text dropdowns with something far more intuitive.',
        images: [
          { src: zoneScreen1, alt: 'Building inventory list', caption: 'Building inventory' },
          { src: zoneScreen2, alt: 'Choose number of floors', caption: 'Select floors' },
          { src: zoneScreen3, alt: 'Choose building shape using a 3D picker', caption: 'Building shape' },
        ],
      },
      {
        phase: 'Outcome', title: 'A faster field tool',
        body: 'Transformed a slow, error-prone field tool into a fast and satisfying mobile experience — making it easier for chimney sweepers to collect the building data that local institutions need to tackle air pollution across Poland.',
      },
    ],
  },
}
