# **App Name**: Jinni AI

## Core Features:

- Showcase Content Presentation: Displays all static and semi-static content across various sections (Nav, Hero, Manifesto, How it Works, Footer) in the specified 'Techy Blueprint' visual style.
- Interactive Terminal Emulator: Animates a terminal-like component in the Hero section with a typewriter effect, cycling through use cases and demonstrating Jinni's local-first capabilities.
- Dynamic Cloud Data Counter: Animates the 'Alexa → cloud' byte counter with random increments, contrasting with Jinni's static '0 bytes' data transmission.
- Waitlist Signup Form: Provides a user interface for collecting waitlist sign-ups, including email, use case selection (toggle buttons), and an optional message field.
- Waitlist Supabase Integration: Handles form validation and submission, integrating with Supabase to store waitlist data (email, use_case, message, created_at) into the 'waitlist' table.
- Smooth Page Navigation: Implements smooth scrolling for anchor links within the navigation bar, enhancing user experience when jumping between sections.
- Post-Submission Confirmation UI: After a successful waitlist submission, replaces the form with an animated terminal-style confirmation message.

## Style Guidelines:

- Background color: Deep technical blue-gray (#0D1520) for the main body, with a darker shade (#080E18) for cards and prominent surfaces.
- Primary accent color: Vibrant tech blue (#4DA8FF) used for calls-to-action, active elements, main headlines, and logo.
- Secondary accent color: A refreshing green (#7DD3A8) signifying success, confirmation, and positive statuses.
- Muted text and secondary information: A subtle blue-gray (#4A6A8E) for descriptions, labels, and less prominent text.
- High-contrast text: Light off-white (#E8F2FF) for primary text elements like H1s and critical terminal outputs.
- Borders and subtle annotations: A darker blue-gray (#1E3555) for all border lines and schematic annotations.
- Error states: A distinct red (#E87070) for indicating submission errors or critical alerts.
- Background pattern color: A semi-transparent deep blue (#1A2D47) forming a subtle 1px grid pattern over the main background.
- Headline, labels, code, and navigation font: 'IBM Plex Mono' (monospace), for a consistent technical and programmatic feel. Note: currently only Google Fonts are supported.
- Body and description font: 'IBM Plex Sans' (sans-serif), for clean readability in longer text blocks. Note: currently only Google Fonts are supported.
- No dedicated iconography; visual interest is created through typographic elements, structural lines, borders, and monospace annotations like section numbers and pill-chips.
- Single-page, scrollable layout with smooth scrolling. Max content width of 960px, centered, with generous section padding (96px desktop, 64px mobile).
- A subtle global CSS grid pattern applied to the background to reinforce the 'Techy Blueprint' aesthetic.
- Sharp, schematic design with minimal border-radius (3-4px) and fine 0.5px solid borders (color #1E3555) used consistently across elements.
- Sticky navigation bar with a subtle backdrop filter blur and a bottom border.
- All grid layouts collapse to single columns on mobile (< 768px), and terminal font sizes adjust for responsiveness.
- Hero section features a 'live terminal' with a character-by-character typewriter effect and blinking cursor, looping through defined content blocks.
- The 'Alexa → cloud' bytes counter animates with random increments every 2-3 seconds, dynamically highlighting data usage.
- Smooth scrolling is implemented for all internal anchor links.
- Animations are deliberately minimal and functional, avoiding scroll-triggered effects, hovers, or parallax, maintaining a 'disciplined' aesthetic.