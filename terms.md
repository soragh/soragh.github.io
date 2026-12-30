---
layout: default
title: "Terms & Conditions"
description: "Terms and conditions, privacy overview, and cookie notice for Soragh Rimal's personal website."
permalink: /terms/
---

<section class="detail-page">
  <div class="container container--narrow">
    <header class="detail-header">
      <div class="eyebrow">Legal</div>
      <h1>Terms &amp; Conditions</h1>
      <p class="lead">Last updated: {{ "now" | date: "%B %-d, %Y" }}</p>
    </header>

    <div class="prose">
      <h2>1. Acceptance of Terms</h2>
      <p>
        By accessing or using this website (<strong>{{ site.url }}</strong>), you agree to be
        bound by these Terms &amp; Conditions. If you do not agree with any part of these terms,
        please do not use the website.
      </p>

      <h2>2. Purpose &amp; Information Only</h2>
      <p>
        The content published on this site is provided for general informational purposes to
        describe the technical, data engineering, automation, and leadership services offered by
        {{ site.author.name }}. Nothing on this site constitutes formal legal, financial, or
        binding contractual advice unless agreed in a separate written contract.
      </p>

      <h2>3. Intellectual Property</h2>
      <p>
        Unless otherwise stated, all original text, layout, code, graphics, and case-study
        descriptions on this site are the intellectual property of {{ site.author.name }} and
        may not be copied, redistributed, or repurposed commercially without prior written
        permission.
      </p>

      <h2>4. Inquiries &amp; Contact Form</h2>
      <p>
        When you submit an inquiry through the contact form, your name, email address, inquiry
        type, and message are used solely to respond to your request. Please do not submit
        confidential, sensitive, or proprietary information via the public contact form before
        a mutual agreement or NDA is in place.
      </p>

      <h2 id="cookies">5. Cookies &amp; Local Storage</h2>
      <p>
        This website uses minimal browser storage to provide a reliable experience:
      </p>
      <ul>
        <li><strong>Essential storage:</strong> Remembering your cookie consent choice (<code>accepted</code> or <code>declined</code>).</li>
        <li><strong>Offline / PWA caching (if accepted):</strong> Enabling the site as an installable Progressive Web App and caching core pages plus the offline mini-game so you can still play when disconnected.</li>
        <li><strong>Analytics &amp; visitor counting (if accepted):</strong> Loads Google Tag Manager (<code>GTM-W3CRCGGP</code>) and stores an anonymous random visitor ID, first-seen timestamp, and visit count in your browser to distinguish new vs. returning visitors and measure page views, referrers, and lead clicks. No personal data from the contact form is sent to analytics.</li>
      </ul>
      <p>
        You can change your preference at any time using the <strong>Cookie settings</strong>
        link in the site footer, or clear stored data directly in your browser settings.
      </p>

      <h2>6. External Links</h2>
      <p>
        This website may link to third-party sites (such as LinkedIn, GitHub, booking tools, or
        form providers). {{ site.author.name }} is not responsible for the content, privacy
        practices, or availability of external websites.
      </p>

      <h2>7. Limitation of Liability</h2>
      <p>
        While care is taken to keep this website accurate and available, it is provided
        &ldquo;as is&rdquo; without warranties of any kind. To the fullest extent permitted by
        law, {{ site.author.name }} shall not be liable for any indirect or consequential loss
        arising from your use of this website.
      </p>

      <h2>8. Governing Law</h2>
      <p>
        These Terms &amp; Conditions are governed by and construed in accordance with the laws
        of England and Wales.
      </p>

      <h2>9. Contact</h2>
      <p>
        If you have any questions about these terms or cookie usage, please email
        <a href="mailto:{{ site.author.email }}">{{ site.author.email }}</a>.
      </p>
    </div>
  </div>
</section>
