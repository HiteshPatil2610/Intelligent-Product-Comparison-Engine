# Project overview

Raccoon Compare helps a shopper choose between similar products when price, battery life and other features pull in different directions. A student and a commuter can compare the same headphones and reach different conclusions.

## Product scope

The first catalogue contains six fictional wireless headphones and six fictional power banks. The goal is a standalone MERN application with transparent scoring, a responsive comparison table and shareable results.

The frontend compares selected products. The catalogue also contains three Apple phones with manufacturer and benchmark links. The server exposes catalogue queries and weighted comparisons through MongoDB or an explicit read-only demo mode. See [progress](progress-tracker.md) for verification and remaining work.

## Future reuse

Keep scoring independent of HTTP and MongoDB. A future Raccoon Hub adapter could supply products in the same format, including stable identifiers, units and price in paise. No live integration exists.

Defer accounts, checkout, scraping, affiliate reporting and generated descriptions for this assessment.
