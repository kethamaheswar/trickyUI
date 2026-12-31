# New Year 2027 Surprise 🎉

A playful, responsive New Year prank page. The visitor tries to catch a moving button five times; after the fifth escape it unlocks, and the next click starts a countdown and celebration.

## Features
- Responsive midnight-purple celebration UI.
- Button dodge interaction with five playful messages.
- Touch support for mobile devices.
- Three-second countdown, animated confetti and generated celebratory tones.
- Sound toggle, restart and native share / copy fallback.
- Plain HTML, CSS and JavaScript; no database or servlet required.
- Maven WAR packaging for Apache Tomcat.

## Requirements
- JDK 11 or later
- Maven 3.8+
- Apache Tomcat 9 or 10

## Build
```bash
mvn clean package
```
The WAR is generated at `target/new-year-2027-surprise.war`.

## Deploy to Tomcat
1. Copy `target/new-year-2027-surprise.war` into Tomcat's `webapps/` directory.
2. Start or restart Tomcat.
3. Open `http://localhost:8080/new-year-2027-surprise/`.

For a public link, deploy the WAR to a Tomcat server reachable from the internet and share its public URL. GitHub hosts the source code; it does not run this WAR.

## Project structure
```
pom.xml
src/main/webapp/
  index.html
  css/style.css
  js/script.js
```

## Notes
- The optional Google Fonts import has system-font fallbacks; the page still works without it.
- Browser audio requires a user gesture and may be blocked until sound is enabled.
- Native share and clipboard features depend on browser support and secure-context rules (HTTPS or localhost).
- No personal data is collected or sent to a backend.
